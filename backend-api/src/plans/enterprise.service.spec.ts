import { BadRequestException } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';

function makeEnterpriseService() {
  const savedRows: any[] = [];
  const inquiryRepo = {
    create: jest.fn((data: any) => ({ id: 'inq-uuid-1', createdAt: new Date(), ...data })),
    save: jest.fn(async (entity: any) => {
      savedRows.push(entity);
      return entity;
    }),
    findOne: jest.fn(async () => null),
    createQueryBuilder: jest.fn(),
  } as any;

  const dataSource = {
    query: jest.fn().mockResolvedValue([]),
  } as any;

  const subscriptionsService = {
    assignPlan: jest.fn().mockResolvedValue({ planName: 'Standard', status: 'active' }),
    customizeEnterprise: jest.fn().mockResolvedValue({ planName: 'Enterprise', status: 'active' }),
  } as any;

  const service = new EnterpriseService(inquiryRepo, dataSource, subscriptionsService);
  return { service, inquiryRepo, dataSource, subscriptionsService };
}

describe('EnterpriseService (Subscription Inquiries)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates an Enterprise Custom inquiry with ENT reference and requested features', async () => {
    const { service, inquiryRepo } = makeEnterpriseService();
    const res = await service.createInquiry({
      fullName: 'Alice Security',
      companyName: 'CyberDefend Ltd',
      email: 'alice@cyberdefend.io',
      inquiryType: 'enterprise_custom',
      currentPlan: 'Premium',
      targetPlan: 'Enterprise',
      requestedFeatures: ['sla_guarantees', 'dedicated_ai_instance'],
      numberOfUsers: '51-200',
    });

    expect(res.reference).toMatch(/^ENT-\d{4}-\d{4}$/);
    expect(res.inquiryType).toBe('enterprise_custom');
    expect(res.currentPlan).toBe('Premium');
    expect(res.targetPlan).toBe('Enterprise');
    expect(res.status).toBe('new');
    expect(inquiryRepo.save).toHaveBeenCalledTimes(1);
  });

  it('creates a Downgrade inquiry with DWG reference even without companyName', async () => {
    const { service } = makeEnterpriseService();
    const res = await service.createInquiry({
      fullName: 'Bob Developer',
      email: 'bob@example.com',
      inquiryType: 'downgrade',
      currentPlan: 'Premium',
      targetPlan: 'Standard',
      customRequirements: 'Switching down after audit engagement finished.',
      userId: 'user-bob-1',
    });

    expect(res.reference).toMatch(/^DWG-\d{4}-\d{4}$/);
    expect(res.inquiryType).toBe('downgrade');
    expect(res.companyName).toBe('');
    expect(res.currentPlan).toBe('Premium');
    expect(res.targetPlan).toBe('Standard');
    expect(res.userId).toBe('user-bob-1');
  });

  it('creates a Plan Customization inquiry with CST reference', async () => {
    const { service } = makeEnterpriseService();
    const res = await service.createInquiry({
      fullName: 'Carol Lead',
      email: 'carol@example.com',
      inquiryType: 'plan_customization',
      currentPlan: 'Standard',
      targetPlan: 'Custom',
      requestedFeatures: ['private_security_hub'],
    });

    expect(res.reference).toMatch(/^CST-\d{4}-\d{4}$/);
    expect(res.inquiryType).toBe('plan_customization');
  });

  it('resolves a downgrade inquiry by matching user email and applying the target plan', async () => {
    const { service, inquiryRepo, dataSource, subscriptionsService } = makeEnterpriseService();
    inquiryRepo.findOne.mockResolvedValueOnce({
      id: 'inq-dwg-1',
      reference: 'DWG-2026-1234',
      userId: null,
      inquiryType: 'downgrade',
      currentPlan: 'Premium',
      targetPlan: 'Standard',
      fullName: 'Bob Developer',
      companyName: '',
      email: 'bob@example.com',
      status: 'new',
    });
    dataSource.query.mockResolvedValueOnce([
      { id: 'user-bob-1', username: 'bobdev', rank: 'Premium' },
    ]);

    const result = await service.resolveInquiry(
      'inq-dwg-1',
      { action: 'assign_plan', targetPlan: 'Standard' },
      'admin@vultacore.app',
    );

    expect(subscriptionsService.assignPlan).toHaveBeenCalledWith(
      'user-bob-1',
      'Standard',
      'admin@vultacore.app',
    );
    expect(result.appliedPlan).toBe('Standard');
    expect(result.resolvedUserId).toBe('user-bob-1');
    expect(result.inquiry.status).toBe('converted');
    expect(result.inquiry.resolvedCurrentPlan).toBe('Standard');
  });

  it('resolves an enterprise inquiry with customer-specific features and marks converted', async () => {
    const { service, inquiryRepo, dataSource, subscriptionsService } = makeEnterpriseService();
    inquiryRepo.findOne.mockResolvedValueOnce({
      id: 'inq-ent-1',
      reference: 'ENT-2026-4321',
      userId: 'user-alice-1',
      inquiryType: 'enterprise_custom',
      currentPlan: 'Free',
      targetPlan: 'Enterprise',
      fullName: 'Alice Security',
      companyName: 'CyberDefend Ltd',
      email: 'alice@cyberdefend.io',
      status: 'new',
    });
    dataSource.query.mockResolvedValueOnce([
      { id: 'user-alice-1', username: 'alicesec', rank: 'Free' },
    ]);

    const result = await service.resolveInquiry(
      'inq-ent-1',
      {
        action: 'customize_enterprise',
        enterpriseConfig: {
          approvedFeatures: ['sla_guarantees', 'dedicated_ai_instance'],
          customPrice: 109,
          billingInterval: 'month',
          status: 'active',
        },
      },
      'admin@vultacore.app',
    );

    expect(subscriptionsService.customizeEnterprise).toHaveBeenCalledWith(
      'user-alice-1',
      expect.objectContaining({
        approvedFeatures: ['sla_guarantees', 'dedicated_ai_instance'],
        customPrice: 109,
      }),
      'admin@vultacore.app',
    );
    expect(result.inquiry.status).toBe('converted');
    expect(result.appliedPlan).toBe('Enterprise');
  });

  it('rejects resolving assign_plan when no registered user matches the inquiry email', async () => {
    const { service, inquiryRepo, dataSource } = makeEnterpriseService();
    inquiryRepo.findOne.mockResolvedValueOnce({
      id: 'inq-missing-user',
      reference: 'DWG-2026-9999',
      userId: null,
      inquiryType: 'downgrade',
      targetPlan: 'Free',
      email: 'nobody@example.com',
      status: 'new',
    });
    dataSource.query.mockResolvedValue([]);

    await expect(
      service.resolveInquiry('inq-missing-user', {
        action: 'assign_plan',
        targetPlan: 'Free',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
