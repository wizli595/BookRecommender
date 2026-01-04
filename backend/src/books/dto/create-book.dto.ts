import { IsString, IsNumber, IsOptional, Min, Max, MinLength } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  author: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsNumber()
  @Min(1000)
  @Max(new Date().getFullYear() + 1)
  publishedYear: number;

  @IsOptional()
  @IsString()
  categoryId?: string;
}
