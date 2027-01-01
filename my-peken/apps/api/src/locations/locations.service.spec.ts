import { Test, TestingModule } from '@nestjs/testing';
import { DistanceProvider } from '../integrations/maps/distance.provider.js';
import { NominatimProvider } from '../integrations/maps/nominatim.provider.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LocationsService } from './locations.service.js';

describe('LocationsService', () => {
  let service: LocationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationsService,
        { provide: PrismaService, useValue: {} },
        { provide: NominatimProvider, useValue: {} },
        { provide: DistanceProvider, useValue: {} },
      ],
    }).compile();

    service = module.get<LocationsService>(LocationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
