package com.urbancare.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.urbancare.entity.StoredFile;

@Repository
public interface StoredFileRepository extends JpaRepository<StoredFile, String> {

}