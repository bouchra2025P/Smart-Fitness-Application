// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract AntiFraud {
    function validateSteps(
        address user,
        uint256 steps,
        uint256 pressure
    ) external pure returns (bool) {
        return true;  // accepte tout pour les tests
    }
}