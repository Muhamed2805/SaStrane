import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ListingCategory,
  SessionRevocationReason,
  UserRole,
} from '../generated/prisma/enums.js';
import bcrypt from 'bcrypt';
import { createHmac } from 'crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { EmailService } from '../email/email.service.js';
import { StorageService } from '../storage/storage.service.js';
import { SessionsService, type SessionGrant } from './sessions.service.js';
import { TERMS_VERSION } from './terms.js';

// The service imports bcrypt's default export.
vi.mock('bcrypt', () => {
  const mocked = { compare: vi.fn(), hash: vi.fn() };
  return { ...mocked, default: mocked };
});

// bcrypt's functions are overloaded (callback and promise forms), so
// vi.mocked() would pick the callback form. Type the promise form directly.
const hashMock = bcrypt.hash as unknown as Mock<
  (data: string, rounds: number) => Promise<string>
>;
const compareMock = bcrypt.compare as unknown as Mock<
  (data: string, encrypted: string) => Promise<boolean>
>;

type EmailInput = { email: string; fullName: string; code: string };

describe('AuthService', () => {
  const userRepository = {
    create: vi.fn<(input: unknown) => Promise<unknown>>(),
    delete: vi.fn<(input: unknown) => Promise<unknown>>(),
    deleteMany: vi.fn<(input: unknown) => Promise<{ count: number }>>(),
    findUnique: vi.fn<(input: unknown) => Promise<unknown>>(),
    update: vi.fn<(input: unknown) => Promise<unknown>>(),
    updateMany: vi.fn<(input: unknown) => Promise<{ count: number }>>(),
  };
  const jwtService = {
    signAsync: vi.fn<(payload: unknown) => Promise<string>>(),
  };
  const configService = {
    get: vi.fn((key: string) => {
      if (key === 'EMAIL_VERIFICATION_SECRET') return 'verification-secret';
      if (key === 'JWT_SECRET') return 'jwt-secret';
      return undefined;
    }),
  };
  const emailService = {
    sendVerificationCode: vi.fn<(input: EmailInput) => Promise<void>>(),
    sendPasswordResetCode: vi.fn<(input: EmailInput) => Promise<void>>(),
  };
  const sessionsService = {
    create:
      vi.fn<
        (
          ...args: Parameters<SessionsService['create']>
        ) => ReturnType<SessionsService['create']>
      >(),
    rotate:
      vi.fn<
        (
          ...args: Parameters<SessionsService['rotate']>
        ) => ReturnType<SessionsService['rotate']>
      >(),
    revokeByRefreshToken: vi.fn<(rawToken: string) => Promise<void>>(),
    revokeAllForUser:
      vi.fn<
        (
          userId: string,
          reason: SessionRevocationReason,
          db: unknown,
        ) => Promise<void>
      >(),
  };
  const storage = { url: (key: string) => `https://files.test/${key}` };
  type TransactionCallback = (tx: unknown) => Promise<unknown>;
  const prisma = {
    user: userRepository,
    $transaction: vi.fn<(callback: TransactionCallback) => Promise<unknown>>(),
  };
  // Interactive transactions run their callback with a client that behaves
  // like the main one.
  const runTransaction = (callback: TransactionCallback) => callback(prisma);

  const service = new AuthService(
    prisma as unknown as PrismaService,
    jwtService as unknown as JwtService,
    configService as unknown as ConfigService,
    emailService as unknown as EmailService,
    sessionsService as unknown as SessionsService,
    storage as unknown as StorageService,
  );

  const issuedRefreshToken = {
    value: 'new-refresh-token',
    expiresAt: new Date('2026-10-29T12:00:00.000Z'),
  };

  const user = {
    id: 'user-1',
    email: 'user@example.com',
    fullName: 'Test User',
    role: UserRole.BOTH,
    emailNotifications: true,
    bio: 'Kosim travu vikendom.',
    skills: [ListingCategory.LAWN_MOWING],
    location: null,
    avatarId: 'avatar-1',
    isAdmin: false,
    suspendedAt: null as Date | null,
    emailVerifiedAt: new Date('2026-09-15T12:00:00.000Z'),
    passwordHash: 'stored-password-hash',
    emailVerificationCodeHash: null,
    emailVerificationExpiresAt: null,
    emailVerificationSentAt: null,
    emailVerificationAttempts: 0,
    createdAt: new Date('2026-09-15T12:00:00.000Z'),
    updatedAt: new Date('2026-09-15T12:00:00.000Z'),
  };

  // The row as the database returns it, and the user as the API sends it.
  const publicUserRow = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    emailNotifications: user.emailNotifications,
    bio: user.bio,
    skills: user.skills,
    location: null,
    avatarId: user.avatarId,
    isAdmin: false,
    createdAt: user.createdAt,
  };
  const publicUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    emailNotifications: user.emailNotifications,
    bio: user.bio,
    skills: user.skills,
    location: null,
    avatarUrl: 'https://files.test/avatars/user-1/avatar-1.webp',
    isAdmin: false,
    createdAt: user.createdAt,
  };

  beforeEach(() => {
    vi.resetAllMocks();
    configService.get.mockImplementation((key: string) => {
      if (key === 'EMAIL_VERIFICATION_SECRET') return 'verification-secret';
      if (key === 'JWT_SECRET') return 'jwt-secret';
      return undefined;
    });
    prisma.$transaction.mockImplementation(runTransaction);
    sessionsService.create.mockResolvedValue({
      sessionId: 'session-1',
      refreshToken: issuedRefreshToken,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('register', () => {
    it('normalizes the email, hashes the password, and sends a verification code', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-09-15T12:00:00.000Z'));
      userRepository.findUnique.mockResolvedValue(null);
      hashMock.mockResolvedValue('new-password-hash');
      userRepository.create.mockResolvedValue(user);
      userRepository.update.mockResolvedValue(user);
      emailService.sendVerificationCode.mockResolvedValue(undefined);

      const result = await service.register({
        email: 'USER@EXAMPLE.COM',
        password: 'secure-password',
        fullName: 'Test User',
        role: UserRole.BOTH,
        acceptTerms: true,
      });

      expect(userRepository.findUnique).toHaveBeenCalledWith({
        where: { email: 'user@example.com' },
        select: {
          id: true,
          emailVerifiedAt: true,
          emailVerificationSentAt: true,
        },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('secure-password', 12);
      // Mock call arguments are typed as `unknown`; narrow them immediately.
      const createInput = userRepository.create.mock.calls[0][0] as {
        data: {
          email: string;
          passwordHash: string;
          fullName: string;
          role: UserRole;
          emailVerificationCodeHash: string;
          emailVerificationExpiresAt: Date;
          emailVerificationSentAt: Date;
          emailVerificationAttempts: number;
        };
      };
      expect(createInput.data).toEqual(
        expect.objectContaining({
          email: 'user@example.com',
          passwordHash: 'new-password-hash',
          fullName: 'Test User',
          role: UserRole.BOTH,
          emailVerificationExpiresAt: new Date('2026-09-15T12:10:00.000Z'),
          emailVerificationSentAt: new Date('2026-09-15T12:00:00.000Z'),
          emailVerificationAttempts: 0,
          termsAcceptedAt: new Date('2026-09-15T12:00:00.000Z'),
          termsVersion: TERMS_VERSION,
        }),
      );
      const emailInput = emailService.sendVerificationCode.mock.calls[0][0];
      expect(emailInput.email).toBe(user.email);
      expect(emailInput.fullName).toBe(user.fullName);
      expect(emailInput.code).toMatch(/^\d{6}$/);
      expect(createInput.data.emailVerificationCodeHash).toBe(
        createHmac('sha256', 'verification-secret')
          .update(`user@example.com:${emailInput.code}`)
          .digest('hex'),
      );
      expect(result).toEqual({
        email: user.email,
        verificationRequired: true,
        expiresInSeconds: 600,
      });
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('rejects an email that is already registered', async () => {
      userRepository.findUnique.mockResolvedValue({
        id: user.id,
        emailVerifiedAt: user.emailVerifiedAt,
      });

      await expect(
        service.register({
          email: 'USER@EXAMPLE.COM',
          password: 'secure-password',
          fullName: 'Test User',
          role: UserRole.CLIENT,
          acceptTerms: true,
        }),
      ).rejects.toThrow(ConflictException);

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(userRepository.create).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('removes the unverified account when email delivery fails', async () => {
      userRepository.findUnique.mockResolvedValue(null);
      hashMock.mockResolvedValue('new-password-hash');
      userRepository.create.mockResolvedValue(user);
      emailService.sendVerificationCode.mockRejectedValue(
        new Error('email provider unavailable'),
      );
      userRepository.deleteMany.mockResolvedValue({ count: 1 });

      await expect(
        service.register({
          email: user.email,
          password: 'secure-password',
          fullName: user.fullName,
          role: UserRole.BOTH,
          acceptTerms: true,
        }),
      ).rejects.toThrow('email provider unavailable');

      expect(userRepository.deleteMany).toHaveBeenCalledWith({
        where: { id: user.id, emailVerifiedAt: null },
      });
    });

    // Someone else may have registered the address first, with a password
    // its owner does not know.
    it('replaces the password, name and code of an unconfirmed account', async () => {
      userRepository.findUnique.mockResolvedValue({
        id: user.id,
        emailVerifiedAt: null,
        emailVerificationSentAt: new Date(Date.now() - 61_000),
      });
      hashMock.mockResolvedValue('owner-password-hash');
      userRepository.update.mockResolvedValue(user);
      emailService.sendVerificationCode.mockResolvedValue(undefined);

      await expect(
        service.register({
          email: user.email,
          password: 'owner-password',
          fullName: 'Pravi Vlasnik',
          role: UserRole.CLIENT,
          acceptTerms: true,
        }),
      ).resolves.toMatchObject({ verificationRequired: true });

      expect(userRepository.create).not.toHaveBeenCalled();
      const update = userRepository.update.mock.calls[0][0] as {
        where: unknown;
        data: Record<string, unknown>;
      };
      expect(update.where).toEqual({ id: user.id });
      expect(update.data).toMatchObject({
        passwordHash: 'owner-password-hash',
        fullName: 'Pravi Vlasnik',
        role: UserRole.CLIENT,
        emailVerificationAttempts: 0,
      });
      const sent = emailService.sendVerificationCode.mock.calls[0][0] as {
        code: string;
      };
      expect(update.data.emailVerificationCodeHash).toBe(
        createHmac('sha256', 'verification-secret')
          .update(`user@example.com:${sent.code}`)
          .digest('hex'),
      );
    });

    it('waits a minute before replacing an unconfirmed account again', async () => {
      userRepository.findUnique.mockResolvedValue({
        id: user.id,
        emailVerifiedAt: null,
        emailVerificationSentAt: new Date(Date.now() - 30_000),
      });

      await expect(
        service.register({
          email: user.email,
          password: 'other-password',
          fullName: 'Neko Drugi',
          role: UserRole.CLIENT,
          acceptTerms: true,
        }),
      ).rejects.toMatchObject({ status: 429 });

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(userRepository.update).not.toHaveBeenCalled();
      expect(emailService.sendVerificationCode).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('returns a safe user response and starts a new session', async () => {
      userRepository.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(true);
      jwtService.signAsync.mockResolvedValue('access-token');

      const result = await service.login(
        {
          email: 'USER@EXAMPLE.COM',
          password: 'secure-password',
        },
        'Test Browser',
      );

      expect(userRepository.findUnique).toHaveBeenCalledWith({
        where: { email: 'user@example.com' },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith(
        'secure-password',
        user.passwordHash,
      );
      expect(result.user).toEqual(publicUser);
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(sessionsService.create).toHaveBeenCalledWith(
        user.id,
        'Test Browser',
      );
      // The session id lets every request check that the session is active.
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: user.id,
        sid: 'session-1',
        email: user.email,
        role: user.role,
      });
      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe(issuedRefreshToken);
    });

    it('rejects an unknown email without comparing a password', async () => {
      userRepository.findUnique.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'missing@example.com',
          password: 'secure-password',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('rejects an invalid password without issuing tokens', async () => {
      userRepository.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(false);

      await expect(
        service.login({
          email: user.email,
          password: 'wrong-password',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(jwtService.signAsync).not.toHaveBeenCalled();
      expect(sessionsService.create).not.toHaveBeenCalled();
    });

    it('rejects a suspended account after checking the password', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        suspendedAt: new Date('2026-11-06T12:00:00.000Z'),
      });
      compareMock.mockResolvedValue(true);

      await expect(
        service.login({ email: user.email, password: 'secure-password' }),
      ).rejects.toMatchObject({
        response: { code: 'ACCOUNT_SUSPENDED' },
      });

      expect(sessionsService.create).not.toHaveBeenCalled();
    });

    it('rejects a valid password until the email is verified', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        emailVerifiedAt: null,
      });
      compareMock.mockResolvedValue(true);

      await expect(
        service.login({
          email: user.email,
          password: 'secure-password',
        }),
      ).rejects.toThrow(ForbiddenException);

      expect(jwtService.signAsync).not.toHaveBeenCalled();
      expect(sessionsService.create).not.toHaveBeenCalled();
    });
  });

  describe('verifyEmail', () => {
    const code = '123456';
    const codeHash = createHmac('sha256', 'verification-secret')
      .update(`user@example.com:${code}`)
      .digest('hex');

    it('verifies a valid code and issues a session', async () => {
      const pendingUser = {
        ...user,
        emailVerifiedAt: null,
        emailVerificationCodeHash: codeHash,
        emailVerificationExpiresAt: new Date(Date.now() + 60_000),
        emailVerificationSentAt: new Date(),
      };
      userRepository.findUnique.mockResolvedValue(pendingUser);
      userRepository.update.mockResolvedValue(publicUserRow);
      jwtService.signAsync.mockResolvedValue('access-token');
      compareMock.mockResolvedValue(true);

      const result = await service.verifyEmail({
        email: user.email,
        code,
        password: 'secure-password',
      });

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'secure-password',
        user.passwordHash,
      );

      expect(result.user).toEqual(publicUser);
      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe(issuedRefreshToken);
      expect(sessionsService.create).toHaveBeenCalledWith(user.id, undefined);
      const verificationUpdate = userRepository.update.mock.calls[0][0] as {
        where: { id: string };
        data: {
          emailVerifiedAt: Date;
          emailVerificationCodeHash: null;
          emailVerificationAttempts: number;
        };
      };
      expect(verificationUpdate.where).toEqual({ id: user.id });
      expect(verificationUpdate.data.emailVerifiedAt).toBeInstanceOf(Date);
      expect(verificationUpdate.data.emailVerificationCodeHash).toBeNull();
      expect(verificationUpdate.data.emailVerificationAttempts).toBe(0);
    });

    it('counts an invalid verification attempt without issuing tokens', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        emailVerifiedAt: null,
        emailVerificationCodeHash: codeHash,
        emailVerificationExpiresAt: new Date(Date.now() + 60_000),
      });
      userRepository.update.mockResolvedValue(user);

      await expect(
        service.verifyEmail({
          email: user.email,
          code: '654321',
          password: 'secure-password',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: user.id },
        data: { emailVerificationAttempts: { increment: 1 } },
      });
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
      expect(sessionsService.create).not.toHaveBeenCalled();
    });

    it('refuses the right code with the password of an older registration', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        emailVerifiedAt: null,
        emailVerificationCodeHash: codeHash,
        emailVerificationExpiresAt: new Date(Date.now() + 60_000),
      });
      userRepository.update.mockResolvedValue(user);
      compareMock.mockResolvedValue(false);

      await expect(
        service.verifyEmail({
          email: user.email,
          code,
          password: 'owner-password',
        }),
      ).rejects.toMatchObject({
        status: 409,
        response: { code: 'REGISTRATION_REPLACED' },
      });

      expect(userRepository.update).toHaveBeenCalledTimes(1);
      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: user.id },
        data: { emailVerificationAttempts: { increment: 1 } },
      });
      expect(sessionsService.create).not.toHaveBeenCalled();
    });
  });

  describe('resendVerification', () => {
    it('does not reveal whether an unknown account exists', async () => {
      userRepository.findUnique.mockResolvedValue(null);

      await expect(
        service.resendVerification('missing@example.com'),
      ).resolves.toEqual({ success: true });

      expect(userRepository.update).not.toHaveBeenCalled();
      expect(emailService.sendVerificationCode).not.toHaveBeenCalled();
    });

    it('enforces a cooldown between verification emails', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        emailVerifiedAt: null,
        emailVerificationSentAt: new Date(),
      });

      await expect(
        service.resendVerification(user.email),
      ).rejects.toMatchObject({ status: 429 });

      expect(userRepository.update).not.toHaveBeenCalled();
      expect(emailService.sendVerificationCode).not.toHaveBeenCalled();
    });
  });

  describe('forgotPassword', () => {
    it('does not reveal whether an account exists', async () => {
      userRepository.findUnique.mockResolvedValue(null);

      await expect(
        service.forgotPassword('MISSING@EXAMPLE.COM'),
      ).resolves.toEqual({ success: true });

      expect(userRepository.update).not.toHaveBeenCalled();
      expect(emailService.sendPasswordResetCode).not.toHaveBeenCalled();
    });

    it('stores a hashed code and sends it to a verified account', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-09-23T12:00:00.000Z'));
      userRepository.findUnique.mockResolvedValue(user);
      userRepository.update.mockResolvedValue(user);
      emailService.sendPasswordResetCode.mockResolvedValue(undefined);

      await expect(service.forgotPassword(user.email)).resolves.toEqual({
        success: true,
      });

      const emailInput = emailService.sendPasswordResetCode.mock.calls[0][0];
      expect(emailInput).toEqual(
        expect.objectContaining({
          email: user.email,
          fullName: user.fullName,
        }),
      );
      expect(emailInput.code).toMatch(/^\d{6}$/);
      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: user.id },
        data: {
          passwordResetCodeHash: createHmac('sha256', 'verification-secret')
            .update(`password-reset:${user.email}:${emailInput.code}`)
            .digest('hex'),
          passwordResetExpiresAt: new Date('2026-09-23T12:10:00.000Z'),
          passwordResetSentAt: new Date('2026-09-23T12:00:00.000Z'),
          passwordResetAttempts: 0,
        },
      });
    });

    it('silently respects the resend cooldown', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...user,
        passwordResetSentAt: new Date(),
      });

      await expect(service.forgotPassword(user.email)).resolves.toEqual({
        success: true,
      });

      expect(userRepository.update).not.toHaveBeenCalled();
      expect(emailService.sendPasswordResetCode).not.toHaveBeenCalled();
    });

    it('clears its code without exposing an email delivery failure', async () => {
      userRepository.findUnique.mockResolvedValue(user);
      userRepository.update.mockResolvedValue(user);
      userRepository.updateMany.mockResolvedValue({ count: 1 });
      emailService.sendPasswordResetCode.mockRejectedValue(
        new Error('provider unavailable'),
      );

      await expect(service.forgotPassword(user.email)).resolves.toEqual({
        success: true,
      });

      expect(userRepository.updateMany).toHaveBeenCalledWith({
        where: {
          id: user.id,
          passwordResetCodeHash: expect.any(String) as unknown,
        },
        data: {
          passwordResetCodeHash: null,
          passwordResetExpiresAt: null,
          passwordResetSentAt: null,
          passwordResetAttempts: 0,
        },
      });
    });
  });

  describe('resetPassword', () => {
    const code = '123456';
    const codeHash = createHmac('sha256', 'verification-secret')
      .update(`password-reset:${user.email}:${code}`)
      .digest('hex');
    const resetUser = {
      ...user,
      passwordResetCodeHash: codeHash,
      passwordResetExpiresAt: new Date(Date.now() + 60_000),
      passwordResetSentAt: new Date(),
      passwordResetAttempts: 0,
    };

    it('atomically replaces the password and revokes existing sessions', async () => {
      userRepository.findUnique.mockResolvedValue(resetUser);
      hashMock.mockResolvedValue('new-password-hash');
      userRepository.updateMany.mockResolvedValue({ count: 1 });
      sessionsService.revokeAllForUser.mockResolvedValue(undefined);

      await expect(
        service.resetPassword({
          email: 'USER@EXAMPLE.COM',
          code,
          password: 'new-secure-password',
        }),
      ).resolves.toEqual({ success: true });

      expect(bcrypt.hash).toHaveBeenCalledWith('new-secure-password', 12);
      expect(userRepository.updateMany).toHaveBeenCalledWith({
        where: { id: user.id, passwordResetCodeHash: codeHash },
        data: {
          passwordHash: 'new-password-hash',
          passwordResetCodeHash: null,
          passwordResetExpiresAt: null,
          passwordResetSentAt: null,
          passwordResetAttempts: 0,
        },
      });
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      // Revoking inside the same transaction means a failure cannot leave the
      // new password in place with old sessions still signed in.
      expect(sessionsService.revokeAllForUser).toHaveBeenCalledWith(
        user.id,
        SessionRevocationReason.PASSWORD_RESET,
        prisma,
      );
    });

    it('rejects a code that a concurrent reset already used', async () => {
      userRepository.findUnique.mockResolvedValue(resetUser);
      hashMock.mockResolvedValue('new-password-hash');
      userRepository.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.resetPassword({
          email: user.email,
          code,
          password: 'new-secure-password',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(sessionsService.revokeAllForUser).not.toHaveBeenCalled();
    });

    it('counts an invalid code without hashing a new password', async () => {
      userRepository.findUnique.mockResolvedValue(resetUser);
      userRepository.update.mockResolvedValue(user);

      await expect(
        service.resetPassword({
          email: user.email,
          code: '654321',
          password: 'new-secure-password',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: user.id },
        data: { passwordResetAttempts: { increment: 1 } },
      });
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(userRepository.updateMany).not.toHaveBeenCalled();
    });

    it('rejects an expired code', async () => {
      userRepository.findUnique.mockResolvedValue({
        ...resetUser,
        passwordResetExpiresAt: new Date(Date.now() - 1),
      });

      await expect(
        service.resetPassword({
          email: user.email,
          code,
          password: 'new-secure-password',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(userRepository.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    const grant: SessionGrant = {
      sessionId: 'session-1',
      user: publicUserRow,
      refreshToken: issuedRefreshToken,
    };

    it('signs a new access token for the rotated session', async () => {
      sessionsService.rotate.mockResolvedValue(grant);
      jwtService.signAsync.mockResolvedValue('new-access-token');

      await expect(service.refresh('current-refresh-token')).resolves.toEqual({
        user: publicUser,
        accessToken: 'new-access-token',
        refreshToken: issuedRefreshToken,
      });

      expect(sessionsService.rotate).toHaveBeenCalledWith(
        'current-refresh-token',
      );
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: user.id,
        sid: 'session-1',
        email: user.email,
        role: user.role,
      });
    });

    it('keeps the current refresh token when a concurrent request rotated it', async () => {
      sessionsService.rotate.mockResolvedValue({
        ...grant,
        refreshToken: null,
      });
      jwtService.signAsync.mockResolvedValue('new-access-token');

      const result = await service.refresh('current-refresh-token');

      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBeNull();
    });

    it('rejects a token that cannot be used', async () => {
      sessionsService.rotate.mockResolvedValue(null);

      await expect(service.refresh('invalid-refresh-token')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
  });

  it('revokes the session that owns the refresh token on logout', async () => {
    sessionsService.revokeByRefreshToken.mockResolvedValue(undefined);

    await service.logout('current-refresh-token');

    expect(sessionsService.revokeByRefreshToken).toHaveBeenCalledWith(
      'current-refresh-token',
    );
  });

  describe('getMe', () => {
    it('returns the public user profile', async () => {
      userRepository.findUnique.mockResolvedValue(publicUserRow);

      await expect(service.getMe(user.id)).resolves.toEqual(publicUser);
      expect(userRepository.findUnique).toHaveBeenCalledWith({
        where: { id: user.id },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          emailNotifications: true,
          bio: true,
          skills: true,
          location: true,
          avatarId: true,
          isAdmin: true,
          createdAt: true,
        },
      });
    });

    it('rejects a session whose user no longer exists', async () => {
      userRepository.findUnique.mockResolvedValue(null);

      await expect(service.getMe('missing-user')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
