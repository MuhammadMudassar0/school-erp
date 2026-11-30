import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { vi } from 'vitest';
import { NotificationsService } from './notifications.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { NOTIFICATION_PROVIDER, type NotificationProvider } from './providers/notification-provider.interface.js';
import { NotificationStatus } from '../../generated/prisma/enums.js';

describe('NotificationsService', () => {
  let service: NotificationsService;
  const sendMock = vi.fn();
  const provider: NotificationProvider = { send: sendMock };
  const prisma = {
    notification: {
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NOTIFICATION_PROVIDER, useValue: provider },
      ],
    }).compile();

    service = module.get(NotificationsService);
  });

  it('marks a notification SENT when the provider succeeds', async () => {
    prisma.notification.create.mockResolvedValue({ id: 'n1', recipientPhone: '+92300', payload: {} });
    prisma.notification.findUnique.mockResolvedValue({ id: 'n1', recipientPhone: '+92300', payload: {} });
    sendMock.mockResolvedValue({ success: true });
    prisma.notification.update.mockResolvedValue({ id: 'n1', status: NotificationStatus.SENT });

    await service.send({
      tenantId: 't1',
      recipientPhone: '+92300',
      channel: 'WHATSAPP',
      template: 'GENERAL',
      payload: {},
    } as never);

    const [{ where, data }] = prisma.notification.update.mock.calls[0] as [
      { where: { id: string }; data: { status: NotificationStatus } },
    ];
    expect(where).toEqual({ id: 'n1' });
    expect(data.status).toBe(NotificationStatus.SENT);
  });

  it('marks a notification FAILED when the provider fails, recording the reason', async () => {
    prisma.notification.create.mockResolvedValue({ id: 'n1', recipientPhone: '+00000000000', payload: {} });
    prisma.notification.findUnique.mockResolvedValue({
      id: 'n1',
      recipientPhone: '+00000000000',
      payload: {},
    });
    sendMock.mockResolvedValue({ success: false, failureReason: 'simulated' });
    prisma.notification.update.mockResolvedValue({ id: 'n1', status: NotificationStatus.FAILED });

    await service.send({
      tenantId: 't1',
      recipientPhone: '+00000000000',
      channel: 'SMS',
      template: 'GENERAL',
      payload: {},
    } as never);

    const [{ where, data }] = prisma.notification.update.mock.calls[0] as [
      { where: { id: string }; data: { status: NotificationStatus; failureReason: string } },
    ];
    expect(where).toEqual({ id: 'n1' });
    expect(data.status).toBe(NotificationStatus.FAILED);
    expect(data.failureReason).toBe('simulated');
  });

  it('rejects a delivery-status update on a notification that is not SENT', async () => {
    prisma.notification.findUnique.mockResolvedValue({ id: 'n1', status: NotificationStatus.QUEUED });

    await expect(service.updateDeliveryStatus('n1', { status: 'DELIVERED' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('accepts a delivery-status update on a SENT notification', async () => {
    prisma.notification.findUnique.mockResolvedValue({ id: 'n1', status: NotificationStatus.SENT });
    prisma.notification.update.mockResolvedValue({ id: 'n1', status: NotificationStatus.DELIVERED });

    await service.updateDeliveryStatus('n1', { status: 'DELIVERED' });

    const [{ where, data }] = prisma.notification.update.mock.calls[0] as [
      { where: { id: string }; data: { status: NotificationStatus } },
    ];
    expect(where).toEqual({ id: 'n1' });
    expect(data.status).toBe(NotificationStatus.DELIVERED);
  });
});
