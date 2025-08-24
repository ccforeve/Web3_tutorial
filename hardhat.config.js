require("@nomicfoundation/hardhat-toolbox");
require("./task");

const config = require("./config");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.19",
  networks: {
    sepolia: {
      url: config.apiKey,
      accounts: [config.sepoliaPrivateKeyAccount1, config.sepoliaPrivateKeyAccount2]
    }
  },
  etherscan: {
    apiKey: "T8KDXJ9C7R9XZ4PSF4WAKCN3CG54UJ89CB",
    timeout: 60000,
    chainId: 11155111
  },
  sourcify: {
    // Disabled by default
    // Doesn't need an API key
    enabled: true
  }
};
