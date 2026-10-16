import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Mevcut şifre boş bırakılamaz.' })
  currentPass!: string;

  // Kayıt ve girişteki kuralla aynı olmalı; aksi halde kullanıcı hesabına giremez.
  @IsString()
  @MinLength(6, { message: 'Yeni şifre en az 6 karakter olmalıdır.' })
  newPass!: string;
}
