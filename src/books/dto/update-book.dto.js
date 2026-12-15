import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) =>
  value === '' || value === undefined || value === null ? undefined : Number(value);

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul buku maksimal 200 karakter' })
  title;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  author;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  description;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stock;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}