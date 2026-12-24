package com.mahalaxmi.cycles.repository;

import com.mahalaxmi.cycles.entity.BusinessSettings;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BusinessSettingsRepository extends MongoRepository<BusinessSettings, String> {
}
