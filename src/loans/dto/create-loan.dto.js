import { Transform } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

const toInt = ({ value }) =>
  value === '' || value === undefined || value === null ? undefined : Number(value);

export class CreateLoanDto {
  @Transform(toInt)
  @IsInt({ message: 'ID buku harus berupa angka' })
  @Min(1, { message: 'Buku wajib dipilih' })
  book_id;
}