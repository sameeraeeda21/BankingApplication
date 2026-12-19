package com.banking.branch.service;

import com.banking.branch.dto.*;
import com.banking.branch.entity.Branch;
import com.banking.branch.exceptions.ResourceNotFoundException;
import com.banking.branch.repository.BranchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BranchServiceImpl
        implements BranchService {

    private final BranchRepository repository;

    @Override
    public BranchResponseDto createBranch(
            BranchRequestDto dto) {

        if (repository.existsByBranchCodeIgnoreCase(dto.getBranchCode())) {
            throw new IllegalArgumentException("Branch code already exists");
        }

        Branch branch = new Branch();

        branch.setBranchName(dto.getBranchName());
        branch.setBranchCode(dto.getBranchCode());
        branch.setAddress(dto.getAddress());
        branch.setActive(true);

        return map(repository.save(branch));
    }

    @Override
    public BranchResponseDto getBranchById(
            Long id) {

        return map(
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Branch not found"))
        );
    }

    @Override
    public Page<BranchResponseDto> getAllBranches(
            Pageable pageable) {

        return repository.findAll(pageable)
                .map(this::map);
    }

    @Override
    public BranchResponseDto updateBranch(
            Long id,
            BranchRequestDto dto) {

        Branch branch =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Branch not found"));

        if (repository.existsByBranchCodeIgnoreCaseAndIdNot(dto.getBranchCode(), id)) {
            throw new IllegalArgumentException("Branch code already exists");
        }

        branch.setBranchName(dto.getBranchName());
        branch.setBranchCode(dto.getBranchCode());
        branch.setAddress(dto.getAddress());

        return map(repository.save(branch));
    }

    @Override
    public BranchResponseDto activateBranch(
            Long id) {

        Branch branch =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Branch not found"));

        branch.setActive(true);

        return map(repository.save(branch));
    }

    @Override
    public BranchResponseDto deactivateBranch(
            Long id) {

        Branch branch =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Branch not found"));

        branch.setActive(false);

        return map(repository.save(branch));
    }

    private BranchResponseDto map(
            Branch branch) {

        return new BranchResponseDto(
                branch.getId(),
                branch.getBranchName(),
                branch.getBranchCode(),
                branch.getAddress(),
                branch.isActive()
        );
    }
}