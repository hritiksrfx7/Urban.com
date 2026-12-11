package com.urbancare.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.urbancare.entity.Professional;
import com.urbancare.repository.ProfessionalRepository;

@Service
public class ProfessionalService {
	
	@Autowired
	private ProfessionalRepository professionalRepository;
	public List<Professional> getAllprofessionals(){
		return professionalRepository.findAll();
	}
	
	public Professional saveProfessional(Professional professional) {
		return professionalRepository.save(professional);
	}

}
