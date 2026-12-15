import { IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDto {
  @IsOptional()
  @IsIn(['Dikembalikan', 'Dipinjam'], { message: 'Status peminjaman tidak valid' })
  status;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;
}