import { Injectable } from '@nestjs/common';
import { CreateHealthProfileDto } from './dto/create-health-profile.dto';
import { Repository } from 'typeorm';
import { HealthProfile } from './entities/health-profile.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(HealthProfile)
    private readonly healthProfileRepository: Repository<HealthProfile>,
  ) {}

  getDiseaseList() {
    // Bu liste ilerde "Recipe Filter" için kaynak olacak
    return [
      { id: 'diabetes', name: 'Diyabet', note: 'Düşük glisemik indeksli besinler önerilir' },
      { id: 'celiac', name: 'Çölyak', note: 'Glutensiz tarifler listelenir' },
      { id: 'hypertension', name: 'Hipertansiyon', note: 'Düşük sodyum odaklı beslenme' },
      { id: 'lactose', name: 'Laktoz İntoleransı', note: 'Süt ürünleri alternatifi sunulur' }
    ];
  }

  async saveOrUpdateProfile(userId: string, dto: CreateHealthProfileDto) {
    // ACID: Veri tutarlılığı için önce kontrol et
    let profile = await this.healthProfileRepository.findOne({
      where: { user: { id: userId } }
    });

    // Yalnızca kullanıcının değiştirebileceği alanlar; skor, rozet ve ilişki istemciden alınmaz
    const { age, height, weight, chronicDiseases, intolerances } = dto;
    const editable = { age, height, weight, chronicDiseases, intolerances };
    (Object.keys(editable) as (keyof typeof editable)[]).forEach((key) => {
      if (editable[key] === undefined) delete editable[key];
    });

    if (profile) {
      // DRY: Mevcut veriyi DTO ile güncelle
      Object.assign(profile, editable);
    } else {
      // Yeni profil oluştur ve OneToOne ilişkiyi kur
      profile = this.healthProfileRepository.create({
        ...editable,
        user: { id: userId } // User entity'sinin sadece id'siyle ilişki kurmak için geçici çözüm
      });
    }

    return await this.healthProfileRepository.save(profile);
  }

  async getProfile(userId: string) {
    const profile = await this.healthProfileRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user'], // to get user email and name
    });
    
    if (!profile) {
      // Profil yoksa bile kullanıcının kendi tablosundan (User) adını ve e-postasını alalım
      const user = await this.healthProfileRepository.manager.getRepository('User').findOne({ where: { id: userId } });
      
      return { 
        chronicDiseases: [], 
        intolerances: [], 
        user: { 
          email: user?.['email'] || '', 
          name: user?.['name'] || '' 
        }, 
        age: 0, 
        height: 0, 
        weight: 0 
      };
    }
    
    return profile;
  }
}