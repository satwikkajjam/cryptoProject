// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ProofLeaf {
    struct Batch {
        string batchId;
        string ipfsCid;
        uint256 timestamp;
        address anchoredBy;
    }

    mapping(string => Batch) private batches;

    event BatchAnchored(
        string batchId,
        string ipfsCid,
        uint256 timestamp,
        address anchoredBy
    );

    function anchorBatch(
        string calldata batchId,
        string calldata ipfsCid
    ) external {
        require(
            bytes(batches[batchId].batchId).length == 0,
            "Batch already anchored"
        );

        batches[batchId] = Batch({
            batchId: batchId,
            ipfsCid: ipfsCid,
            timestamp: block.timestamp,
            anchoredBy: msg.sender
        });

        emit BatchAnchored(
            batchId,
            ipfsCid,
            block.timestamp,
            msg.sender
        );
    }

    function getBatch(string calldata batchId)
        external
        view
        returns (Batch memory)
    {
        require(
            bytes(batches[batchId].batchId).length != 0,
            "Batch not found"
        );
        return batches[batchId];
    }
}
