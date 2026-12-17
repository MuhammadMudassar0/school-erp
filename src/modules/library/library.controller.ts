import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { LibraryService } from './library.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createBookSchema, type CreateBookInput } from './dto/create-book.schema.js';
import { checkoutBookSchema, type CheckoutBookInput } from './dto/checkout-book.schema.js';
import { listCheckoutsSchema, type ListCheckoutsInput } from './dto/list-checkouts.schema.js';
import type { User } from '../../generated/prisma/client.js';

const LIBRARIAN_ROLES = ['TEACHER', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN'] as const;

@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Post('books')
  @UseGuards(RolesGuard)
  @Roles(...LIBRARIAN_ROLES)
  create(@CurrentUser() user: User, @Body({ schema: createBookSchema }) body: CreateBookInput) {
    return this.libraryService.create(user.tenantId, body);
  }

  @Get('books')
  findAll(@CurrentUser() user: User) {
    return this.libraryService.findAll(user.tenantId);
  }

  @Get('books/:id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.libraryService.findOne(user.tenantId, id);
  }

  @Post('checkouts')
  @UseGuards(RolesGuard)
  @Roles(...LIBRARIAN_ROLES)
  checkout(@CurrentUser() user: User, @Body({ schema: checkoutBookSchema }) body: CheckoutBookInput) {
    return this.libraryService.checkout(user.tenantId, body);
  }

  @Post('checkouts/:id/return')
  @UseGuards(RolesGuard)
  @Roles(...LIBRARIAN_ROLES)
  returnBook(@CurrentUser() user: User, @Param('id') id: string) {
    return this.libraryService.returnBook(user.tenantId, id);
  }

  @Get('checkouts')
  listCheckouts(@CurrentUser() user: User, @Query({ schema: listCheckoutsSchema }) query: ListCheckoutsInput) {
    return this.libraryService.listCheckouts(user, query);
  }
}
