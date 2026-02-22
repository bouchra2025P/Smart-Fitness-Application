// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

interface IFITX {
    function transfer(address to, uint256 amount) external returns (bool);
}

interface IAntiFraud {
    function validateSteps(address user, uint256 steps, uint256 pressure) external returns (bool);
}

interface IUserRegistry {
    function users(address wallet) external view returns (
        string memory emailHash,
        string memory hederaID,
        uint256 weight,
        uint256 height,
        string memory goal,
        bool exists
    );
}

contract RewardEngine {

    IFITX public token;
    IAntiFraud public antiFraud;
    IUserRegistry public registry; // optionnel selon besoin

    event RewardDistributed(address indexed user, uint256 steps, uint256 rewardAmount);

    constructor(address tokenAddress, address antiFraudAddress, address registryAddress) {
        token = IFITX(tokenAddress);
        antiFraud = IAntiFraud(antiFraudAddress);
        registry = IUserRegistry(registryAddress);
    }

    function rewardUser(
        address user,
        uint256 steps,
        uint256 pressure
    ) public {

        // Optionnel : vérifier user enregistré
        // (décommenter si tu veux valider existence)
        // (, , , , , bool exists) = registry.users(user);
        // require(exists, "User not registered");

        // Vérification anti-triche
        bool legit = antiFraud.validateSteps(user, steps, pressure);
        require(legit, "Fraud detected");

        // Calcul des FITX
        uint256 reward = steps / 50;
        if (steps >= 500) {
            reward += 20; // bonus
        }

        // Distribution
        require(token.transfer(user, reward), "token transfer failed");

        emit RewardDistributed(user, steps, reward);
    }
}
