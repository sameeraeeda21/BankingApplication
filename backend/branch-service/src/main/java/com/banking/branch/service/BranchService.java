package com.banking.branch.service;

import com.banking.branch.dto.BranchRequestDto;
import com.banking.branch.dto.BranchResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface BranchService {

    BranchResponseDto createBranch(
            BranchRequestDto dto);

    BranchResponseDto getBranchById(
            Long id);

    Page<BranchResponseDto> getAllBranches(
            Pageable pageable);

    BranchResponseDto updateBranch(
            Long id,
            BranchRequestDto dto);

    BranchResponseDto activateBranch(
            Long id);

    BranchResponseDto deactivateBranch(
            Long id);
}