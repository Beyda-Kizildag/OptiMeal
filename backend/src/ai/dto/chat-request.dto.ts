import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ChatRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'Mesaj boş olamaz.' })
  message: string;

  @IsOptional()
  @IsArray()
  history?: { role: string; content: string }[];
}
