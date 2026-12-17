import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import type { User } from '../../generated/prisma/client.js';
import type { CreateBookInput } from './dto/create-book.schema.js';
import type { CheckoutBookInput } from './dto/checkout-book.schema.js';
import type { ListCheckoutsInput } from './dto/list-checkouts.schema.js';

@Injectable()
export class LibraryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly studentScope: StudentScopeService,
  ) {}

  create(tenantId: string, input: CreateBookInput) {
    return this.prisma.book.create({
      data: { ...input, tenantId, availableCopies: input.totalCopies },
    });
  }

  findAll(tenantId: string) {
    return this.prisma.book.findMany({ where: { tenantId }, orderBy: { title: 'asc' } });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(() => this.prisma.book.findFirst({ where: { id, tenantId } }), `Book ${id} not found`);
  }

  async checkout(tenantId: string, input: CheckoutBookInput) {
    const book = await this.findOne(tenantId, input.bookId);
    if (book.availableCopies < 1) {
      throw new BadRequestException(`No copies of "${book.title}" are available`);
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.book.update({ where: { id: input.bookId }, data: { availableCopies: { decrement: 1 } } });
      return tx.bookCheckout.create({
        data: {
          tenantId,
          bookId: input.bookId,
          studentId: input.studentId,
          dueDate: input.dueDate,
        },
      });
    });
  }

  async returnBook(tenantId: string, checkoutId: string) {
    const checkout = await findOrThrow(
      () => this.prisma.bookCheckout.findFirst({ where: { id: checkoutId, tenantId } }),
      `Checkout ${checkoutId} not found`,
    );
    if (checkout.returnedAt) {
      throw new BadRequestException('This book has already been returned');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.book.update({ where: { id: checkout.bookId }, data: { availableCopies: { increment: 1 } } });
      return tx.bookCheckout.update({ where: { id: checkoutId }, data: { returnedAt: new Date() } });
    });
  }

  async listCheckouts(user: User, query: ListCheckoutsInput) {
    const studentFilter = await this.studentScope.resolveStudentFilter(user, query.studentId);

    return this.prisma.bookCheckout.findMany({
      where: {
        tenantId: user.tenantId,
        ...(studentFilter
          ? Array.isArray(studentFilter)
            ? { studentId: { in: studentFilter } }
            : { studentId: studentFilter }
          : {}),
        ...(query.bookId ? { bookId: query.bookId } : {}),
      },
      include: { book: true },
      orderBy: { checkoutDate: 'desc' },
    });
  }
}
