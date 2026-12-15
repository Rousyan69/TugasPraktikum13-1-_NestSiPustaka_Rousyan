import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { BooksService } from './books.service';
import { bookCoverOptions, validateCoverSize } from './upload.config';

@Controller('books')
@Dependencies(BooksService)
export class BooksController {
  constructor(booksService) {
    this.booksService = booksService;
  }

  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.booksService.findOne(id);
  }

  @Get(':id/cover')
  @Bind(Param('id'), Res())
  async showCover(id, response) {
    const book = await this.booksService.findCover(id);
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(book.cover_name)}"`,
    );
    return response.sendFile(resolve(book.cover_path));
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Req(), Body(validationPipe(CreateBookDto)), UploadedFile())
  create(request, body, file) {
    validateCoverSize(file);
    return this.booksService.create(body, request.user.sub, file);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Req(), Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  updateFromForm(request, id, body, file) {
    validateCoverSize(file);
    return this.booksService.update(id, body, request.user.sub, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Req(), Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  update(request, id, body, file) {
    validateCoverSize(file);
    return this.booksService.update(id, body, request.user.sub, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Req(), Param('id'))
  remove(request, id) {
    return this.booksService.remove(id, request.user.sub);
  }
}