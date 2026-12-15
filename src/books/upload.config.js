import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname } from 'node:path';
import { diskStorage } from 'multer';

const UPLOAD_DIR = 'uploads/books';
const MAX_COVER_SIZE = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

mkdirSync(UPLOAD_DIR, { recursive: true });

export function deleteStoredFile(filePath) {
  if (filePath && existsSync(filePath)) unlinkSync(filePath);
}

function fileError(message) {
  return new UnprocessableEntityException({ message, errors: { cover: [message] } });
}

export function validateCoverSize(file) {
  if (file && file.size > MAX_COVER_SIZE) {
    deleteStoredFile(file.path);
    throw fileError('Ukuran sampul maksimal 2 MB.');
  }
}

export const bookCoverOptions = {
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (request, file, callback) => {
      const name = `${Date.now()}${Math.round(Math.random() * 1e9)}`;
      callback(null, name + extname(file.originalname).toLowerCase());
    },
  }),
  fileFilter: (request, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return callback(
        fileError('Tipe sampul tidak diizinkan. Gunakan jpg, jpeg, atau png.'),
        false,
      );
    }
    callback(null, true);
  },
};