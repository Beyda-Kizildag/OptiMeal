import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class AddDocumentDto {
  @IsString()
  @IsNotEmpty({ message: 'İçerik boş olamaz.' })
  content: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
