import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  title;

  @Column({ type: 'varchar', length: 150, nullable: true })
  author;

  @Column({ type: 'text', nullable: true })
  description;

  @Column({ type: 'int', default: 1 })
  stock;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_name;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_path;

  @Column({ type: 'int', nullable: true })
  user_id;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => User, (user) => user.books, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}