package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.entity.SequenceCounter;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Service
public class SequenceService {

    private final MongoOperations mongoOperations;

    public SequenceService(MongoOperations mongoOperations) {
        this.mongoOperations = mongoOperations;
    }

    public long nextSequence(String seqName) {
        SequenceCounter counter = mongoOperations.findAndModify(
                Query.query(Criteria.where("_id").is(seqName)),
                new Update().inc("seq", 1L),
                FindAndModifyOptions.options().returnNew(true).upsert(true),
                SequenceCounter.class
        );
        return counter != null ? counter.getSeq() : 1L;
    }

    public String nextPrefixedId(String seqName, String prefix) {
        long val = nextSequence(seqName);
        return prefix + String.format("%04d", val);
    }

    public void initSequenceIfMissing(String seqName, long initialVal) {
        SequenceCounter existing = mongoOperations.findById(seqName, SequenceCounter.class);
        if (existing == null) {
            mongoOperations.save(new SequenceCounter(seqName, initialVal));
        }
    }
}
