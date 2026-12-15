import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Book } from './book.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(booksRepository, config) {
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(book) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: book.id,
      user_id: book.user_id,
      title: book.title,
      author: book.author,
      description: book.description,
      stock: book.stock,
      cover_name: book.cover_name,
      cover_url: book.cover_path ? `${appUrl}/api/books/${book.id}/cover` : null,
      created_at: book.created_at,
      updated_at: book.updated_at,
      user: book.user
        ? { id: book.user.id, name: book.user.name, email: book.user.email }
        : null,
    };
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(id) },
      relations: { user: true },
    });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async findOwnedBook(id, userId) {
    const book = await this.findEntity(id);
    if (book.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah atau menghapus buku ini');
    }
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({
      relations: { user: true },
      order: { created_at: 'DESC' },
    });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId, file) {
    const book = await this.booksRepository.save(
      this.booksRepository.create({
        title: data.title,
        author: data.author ?? null,
        description: data.description ?? null,
        stock: data.stock ?? 1,
        user_id: Number(userId),
        cover_name: file ? file.originalname : null,
        cover_path: file ? file.path : null,
      }),
    );
    return this.findOne(book.id);
  }

  async update(id, data, userId, file) {
    let book;
    try {
      book = await this.findOwnedBook(id, userId);
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    if (data.title !== undefined) book.title = data.title;
    if (data.author !== undefined) book.author = data.author;
    if (data.description !== undefined) book.description = data.description;
    if (data.stock !== undefined) book.stock = data.stock;

    if (file) {
      deleteStoredFile(book.cover_path);
      book.cover_name = file.originalname;
      book.cover_path = file.path;
    } else if (data.remove_cover === '1') {
      deleteStoredFile(book.cover_path);
      book.cover_name = null;
      book.cover_path = null;
    }

    await this.booksRepository.save(book);
    return this.findOne(book.id);
  }

  async remove(id, userId) {
    const book = await this.findOwnedBook(id, userId);
    deleteStoredFile(book.cover_path);
    await this.booksRepository.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Sampul buku tidak ditemukan');
    }
    return book;
  }
}