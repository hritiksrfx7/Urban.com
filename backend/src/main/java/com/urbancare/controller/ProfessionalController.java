package com.urbancare.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbancare.entity.Professional;
import com.urbancare.service.ProfessionalService;

@RestController
@RequestMapping("/api/professionals")
public class ProfessionalController {
	@Autowired
	private ProfessionalService professionalService;
	@GetMapping("all")
	public List<Professional> getAllprofessionals(){
		return professionalService.getAllprofessionals();
	}
	@PostMapping
	public Professional savaProfessional(@RequestBody Professional professional) {
		return professionalService.saveProfessional(professional);
	}

}
