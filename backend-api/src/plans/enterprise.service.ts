import * as crypto from 'crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { EnterpriseInquiry } from './entities/enterprise-inquiry.entity';
import {
  EnterpriseInquiryDto,
  ResolveSubscriptionInquiryDto,
} from './dto/plans.dto';
import { SubscriptionsService } from './subscriptions.service';

export const SUBSCRIPTION_INQUIRY_TYPES = [
  'enterprise_custom',
  'downgrade',
  'plan_customization',
  'other',
] as const;

export type SubscriptionInquiryType = (typeof SUBSCRIPTION_INQUIRY_TYPES)[number];

export interface EnrichedSubscriptionInquiry extends EnterpriseInquiry {
  resolvedUserId?: string | null;
  resolvedUsername?: string | null;
  resolvedCurrentPlan?: string | null;
}

@Injectable()
export class EnterpriseService {
  private readonly logger = new Logger(EnterpriseService.name);

  constructor(
    @InjectRepository(EnterpriseInquiry)
    private readonly inquiryRepo: Repository<EnterpriseInquiry>,
    @Optional()
    private readonly dataSource?: DataSource,
    @Optional()
    @Inject(forwardRef(() => SubscriptionsService))
    private readonly subscriptionsService?: SubscriptionsService,
  ) {}

  private normalizeInquiryType(rawType?: string): SubscriptionInquiryType {
    const normalized = String(rawType || '').trim().toLowerCase();
    if (
      normalized === 'enterprise_custom' ||
      normalized === 'downgrade' ||
      normalized === 'plan_customization' ||
      normalized === 'other'
    ) {
      return normalized;
    }
    return 'enterprise_custom';
  }

  private generateReference(inquiryType: SubscriptionInquiryType): string {
    const random = crypto.randomInt(1000, 9999);
    const year = new Date().getFullYear();
    const prefix =
      inquiryType === 'downgrade'
        ? 'DWG'
        : inquiryType === 'plan_customization'
        ? 'CST'
        : inquiryType === 'other'
        ? 'INQ'
        : 'ENT';
    return `${prefix}-${year}-${random}`;
  }

  async createInquiry(dto: EnterpriseInquiryDto): Promise<EnterpriseInquiry> {
    const fullName = String(dto.fullName || '').trim();
    const email = String(dto.email || '').trim();
    if (!fullName || !email) {
      throw new BadRequestException('Full name and email are required to submit a subscription inquiry.');
    }

    const inquiryType = this.normalizeInquiryType(dto.inquiryType);
    const companyName = String(dto.companyName || '').trim();
    const currentPlan = dto.currentPlan ? String(dto.currentPlan).trim() : null;
    const targetPlan = dto.targetPlan ? String(dto.targetPlan).trim() : null;

    let reference = this.generateReference(inquiryType);
    for (let i = 0; i < 3; i++) {
      const exists = await this.inquiryRepo.findOne({ where: { reference } });
      if (!exists) break;
      reference = this.generateReference(inquiryType);
    }

    const inquiry: EnterpriseInquiry = this.inquiryRepo.create({
      reference,
      userId: dto.userId ? String(dto.userId).trim() : null,
      inquiryType,
      currentPlan,
      targetPlan,
      fullName,
      companyName,
      email,
      phone: String(dto.phone || '').trim(),
      requestedFeatures: JSON.stringify(
        Array.isArray(dto.requestedFeatures) ? dto.requestedFeatures : [],
      ),
      numberOfUsers: String(dto.numberOfUsers || '1-10').trim() || '1-10',
      expectedUsage: dto.expectedUsage ? String(dto.expectedUsage).trim() : null,
      customRequirements: dto.customRequirements
        ? String(dto.customRequirements).trim()
        : null,
      additionalMessage: dto.additionalMessage
        ? String(dto.additionalMessage).trim()
        : null,
      status: 'new',
      adminNotes: null,
    });

    const saved = await this.inquiryRepo.save(inquiry);
    this.logger.log(
      `Created Subscription Inquiry ${saved.reference} (${saved.inquiryType}) for ${saved.email}`,
    );

    await this.notifyAdminOfInquiry(saved);
    return saved;
  }

  private async notifyAdminOfInquiry(inquiry: EnterpriseInquiry): Promise<void> {
    if (!this.dataSource) return;
    const adminEmail = (process.env.ADMIN_EMAIL || 'mohtasham.siddiqui17@gmail.com')
      .toLowerCase()
      .trim();
    try {
      const adminRows = await this.dataSource.query(
        `SELECT id FROM "user" WHERE LOWER(email) = $1 LIMIT 1`,
        [adminEmail],
      );
      const adminId = adminRows?.[0]?.id;
      if (!adminId) return;

      const label =
        inquiry.inquiryType === 'downgrade'
          ? `Downgrade Request (${inquiry.currentPlan || 'Current'} -> ${inquiry.targetPlan || 'Lower Tier'})`
          : inquiry.inquiryType === 'plan_customization'
          ? `Plan Customization Inquiry (${inquiry.targetPlan || inquiry.currentPlan || 'Custom'})`
          : 'Custom Enterprise Plan Inquiry';

      await this.dataSource.query(
        `INSERT INTO notification (id, title, message, "isRead", type, link, "userId", "createdAt")
         VALUES ($1, $2, $3, $4, 'info', '/admin/inquiries', $5, CURRENT_TIMESTAMP)`,
        [
          crypto.randomUUID(),
          `New Subscription Inquiry ${inquiry.reference}`,
          `${label} from ${inquiry.fullName} (${inquiry.email})`,
          false,
          adminId,
        ],
      );
    } catch {
      // Non-fatal in test/SQLite or when notification table lacks a matching admin user
    }
  }

  private async resolveMatchingUserByInquiry(
    inquiry: EnterpriseInquiry,
  ): Promise<{ id: string; username: string | null; rank: string | null } | null> {
    if (!this.dataSource) {
      return inquiry.userId
        ? { id: inquiry.userId, username: null, rank: inquiry.currentPlan || null }
        : null;
    }

    const email = String(inquiry.email || '').toLowerCase().trim();

    try {
      if (inquiry.userId) {
        const rows = await this.dataSource.query(
          `SELECT id, username, rank FROM "user" WHERE id = $1 LIMIT 1`,
          [inquiry.userId],
        );
        if (rows?.[0]) {
          return {
            id: rows[0].id,
            username: rows[0].username || null,
            rank: rows[0].rank || null,
          };
        }
      }

      if (email) {
        const userRows = await this.dataSource.query(
          `SELECT id, username, rank FROM "user" WHERE LOWER(email) = $1 LIMIT 1`,
          [email],
        );
        if (userRows?.[0]) {
          return {
            id: userRows[0].id,
            username: userRows[0].username || null,
            rank: userRows[0].rank || null,
          };
        }

        try {
          const profileRows = await this.dataSource.query(
            `SELECT id, username, INITCAP(plan) as rank FROM profiles WHERE LOWER(email) = $1 LIMIT 1`,
            [email],
          );
          if (profileRows?.[0]) {
            return {
              id: profileRows[0].id,
              username: profileRows[0].username || null,
              rank: profileRows[0].rank || null,
            };
          }
        } catch {
          // Ignore when profiles table is absent (SQLite tests)
        }
      }
    } catch {
      // Ignore query failures on user enrichment
    }

    return inquiry.userId
      ? { id: inquiry.userId, username: null, rank: inquiry.currentPlan || null }
      : null;
  }

  async findAll(
    status?: string,
    inquiryType?: string,
  ): Promise<EnrichedSubscriptionInquiry[]> {
    const query = this.inquiryRepo
      .createQueryBuilder('inquiry')
      .orderBy('inquiry.createdAt', 'DESC');

    if (status && status !== 'ALL') {
      query.andWhere('LOWER(inquiry.status) = LOWER(:status)', { status });
    }
    if (inquiryType && inquiryType !== 'ALL') {
      query.andWhere('LOWER(inquiry.inquiryType) = LOWER(:inquiryType)', {
        inquiryType,
      });
    }

    const items = await query.getMany();
    return Promise.all(
      items.map(async (item) => {
        const matched = await this.resolveMatchingUserByInquiry(item);
        return {
          ...item,
          resolvedUserId: matched?.id || item.userId || null,
          resolvedUsername: matched?.username || null,
          resolvedCurrentPlan: matched?.rank || item.currentPlan || null,
        };
      }),
    );
  }

  async findOne(id: string): Promise<EnterpriseInquiry> {
    const inquiry = await this.inquiryRepo.findOne({ where: { id } });
    if (!inquiry) {
      throw new NotFoundException(`Inquiry with ID "${id}" not found`);
    }
    return inquiry;
  }

  async findByEmailOrUser(email: string, userId?: string): Promise<EnterpriseInquiry | null> {
    if (userId) {
      const byUser = await this.inquiryRepo.findOne({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
      if (byUser) return byUser;
    }
    if (!email) return null;
    return this.inquiryRepo.findOne({
      where: { email },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(
    id: string,
    status: string,
    notes?: string,
  ): Promise<EnterpriseInquiry> {
    const inquiry = await this.findOne(id);
    if (status) {
      inquiry.status = status;
    }
    if (notes !== undefined) {
      inquiry.adminNotes = notes;
    }
    return this.inquiryRepo.save(inquiry);
  }

  async resolveInquiry(
    id: string,
    dto: ResolveSubscriptionInquiryDto,
    adminEmail: string = 'admin',
  ): Promise<{
    inquiry: EnrichedSubscriptionInquiry;
    appliedPlan?: string;
    resolvedUserId?: string | null;
  }> {
    const inquiry = await this.findOne(id);
    const matched = await this.resolveMatchingUserByInquiry(inquiry);
    const resolvedUserId = matched?.id || inquiry.userId || null;

    if (dto.action === 'assign_plan') {
      const targetPlan = String(dto.targetPlan || inquiry.targetPlan || '').trim();
      if (!targetPlan) {
        throw new BadRequestException('A target plan name is required to assign or downgrade a plan.');
      }
      if (!resolvedUserId) {
        throw new BadRequestException(
          `No registered account matches "${inquiry.email}". Ask the user to sign up before applying a plan change.`,
        );
      }
      if (!this.subscriptionsService) {
        throw new BadRequestException('Subscription service unavailable.');
      }

      await this.subscriptionsService.assignPlan(resolvedUserId, targetPlan, adminEmail);
      inquiry.userId = resolvedUserId;
      inquiry.targetPlan = targetPlan;
      inquiry.status = dto.status || 'converted';
      inquiry.adminNotes =
        dto.adminNotes !== undefined
          ? dto.adminNotes
          : `Plan changed to ${targetPlan} by ${adminEmail} via ${inquiry.reference}`;
      const saved = await this.inquiryRepo.save(inquiry);

      return {
        inquiry: {
          ...saved,
          resolvedUserId,
          resolvedUsername: matched?.username || null,
          resolvedCurrentPlan: targetPlan,
        },
        appliedPlan: targetPlan,
        resolvedUserId,
      };
    }

    if (dto.action === 'customize_enterprise') {
      if (!resolvedUserId) {
        throw new BadRequestException(
          `No registered account matches "${inquiry.email}". Ask the user to register first before customizing their Enterprise agreement.`,
        );
      }
      if (!dto.enterpriseConfig) {
        throw new BadRequestException('Enterprise configuration details are required.');
      }
      if (!this.subscriptionsService) {
        throw new BadRequestException('Subscription service unavailable.');
      }

      await this.subscriptionsService.customizeEnterprise(
        resolvedUserId,
        dto.enterpriseConfig,
        adminEmail,
      );

      inquiry.userId = resolvedUserId;
      inquiry.targetPlan = 'Enterprise';
      inquiry.status =
        dto.status ||
        (dto.enterpriseConfig.status === 'active' ? 'converted' : 'under_review');
      inquiry.adminNotes =
        dto.adminNotes !== undefined
          ? dto.adminNotes
          : dto.enterpriseConfig.adminNotes ||
            `Custom Enterprise plan (${dto.enterpriseConfig.status || 'active'}) applied via ${inquiry.reference}`;
      const saved = await this.inquiryRepo.save(inquiry);

      return {
        inquiry: {
          ...saved,
          resolvedUserId,
          resolvedUsername: matched?.username || null,
          resolvedCurrentPlan:
            dto.enterpriseConfig.status === 'active'
              ? 'Enterprise'
              : matched?.rank || inquiry.currentPlan || null,
        },
        appliedPlan: 'Enterprise',
        resolvedUserId,
      };
    }

    if (dto.status) {
      inquiry.status = dto.status;
    }
    if (dto.adminNotes !== undefined) {
      inquiry.adminNotes = dto.adminNotes;
    }
    const saved = await this.inquiryRepo.save(inquiry);
    return {
      inquiry: {
        ...saved,
        resolvedUserId,
        resolvedUsername: matched?.username || null,
        resolvedCurrentPlan: matched?.rank || inquiry.currentPlan || null,
      },
      resolvedUserId,
    };
  }
}
