package com.banking.branch.controller;

import com.banking.branch.dto.*;
import com.banking.branch.service.BranchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/branches")
@RequiredArgsConstructor
public class BranchController {

    private final BranchService service;

    @PostMapping
    public ResponseEntity<BranchResponseDto>
    createBranch(
            @RequestBody BranchRequestDto dto) {

        return new ResponseEntity<>(
                service.createBranch(dto),
                HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BranchResponseDto>
    getBranch(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.getBranchById(id));
    }

    @GetMapping
    public ResponseEntity<Page<BranchResponseDto>>
    getAllBranches(
            Pageable pageable) {

        return ResponseEntity.ok(
                service.getAllBranches(pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BranchResponseDto>
    updateBranch(
            @PathVariable Long id,
            @RequestBody BranchRequestDto dto) {

        return ResponseEntity.ok(
                service.updateBranch(id, dto));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<BranchResponseDto>
    activateBranch(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.activateBranch(id));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<BranchResponseDto>
    deactivateBranch(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.deactivateBranch(id));
    }
}