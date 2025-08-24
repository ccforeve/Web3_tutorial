// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

// 1、创建一个收款函数
// 2、记录投资人并且可以查询
// 3、在锁定期内达到目标值，生产商可以提款
// 4、在锁定期内没有达到目标值，投资人在锁定期以后退款
contract FundMe {
    AggregatorV3Interface internal dataFeed;

    mapping(address => uint256) public addressToAmountFunded;
    
    // 1美元
    uint256 constant MINIMUM_VALUE = 1 * 10 ** 18;

    // 目标值  1000美元
    uint256 constant TARGET = 10 * 10 ** 18;

    // 当前合约的拥有者
    address public owner;

    // 获取当前时间戳
    uint256 deploymentTimestamp;

    // 锁定时间
    uint256 lockTime;

    // erc20地址
    address erc20Address;

    // 众筹提现成功的状态
    bool public getFundSuccess = false;

    /**
     * Network: Sepolia
     * Aggregator: BTC/USD
     * Address: 0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43
     */
    constructor(uint256 _lockTime) {
        owner = msg.sender;
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
        // sepolia testnet ETH/USD
        dataFeed = AggregatorV3Interface(
            0x694AA1769357215DE4FAC081bf1f309aDC325306
        );
    }

    function fund() public payable {
        require(convertEthToUsd(msg.value) >= MINIMUM_VALUE, "You need to spend more ETH!");
        require(block.timestamp < deploymentTimestamp + lockTime, "windows is close");
        addressToAmountFunded[msg.sender] += msg.value;
    }

    /**
     * Returns the latest answer.
     */
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }

    // eth转换为美元
    function convertEthToUsd(uint256 ethAmount) internal view returns(uint256) {
        uint256 usdPrice = uint256(getChainlinkDataFeedLatestAnswer());
        // usd和eth的换算比例是10的8次方，所以要除
        return ethAmount * usdPrice / (10 ** 8);
    }

    // 提现
    function getFund() external windowsClosed onlyOwner {
        require(convertEthToUsd(address(this).balance) >= TARGET, "target is not reached");
        require(address(this).balance > 0, "this balance dont have enough");
        // payable(msg.sender).transfer(address(this).balance);
        bool success;
        (success, ) = payable(msg.sender).call{value: address(this).balance}("");
        require(success, "getFund Transfer failed");
        getFundSuccess = true;
    }

    // 退款
    function refund() external windowsClosed {
        require(convertEthToUsd(address(this).balance) < TARGET, "target is reached");
        require(addressToAmountFunded[msg.sender] != 0, "there is no fund you address");
        // 当前地址退款后清零捐款余额
        // 先更新状态防止重入重复提取
        addressToAmountFunded[msg.sender] = 0;
        bool success;
        (success, ) = payable(msg.sender).call{value: address(this).balance}("");
        require(success, "refund Transfer failed");
    }

    // 铸造token之后设置用户的amount
    function setFunderToAmount(address funder, uint256 amountToUpdate) external {
        require(msg.sender == erc20Address, "you do not have permission to call this function");
        addressToAmountFunded[funder] = amountToUpdate;
    }

    // 限制某个合约调用
    function setERC20Address(address _erc20) public onlyOwner {
        erc20Address = _erc20;
    }

    // 众筹期间内判断
    // 类似java aop，_;在后面是后置，在前面是前置   
    modifier windowsClosed() {
        require(block.timestamp >= deploymentTimestamp + lockTime, "windows is not close");
        _;
    }

    // 是否有操作权限
    modifier onlyOwner() {
        require(owner == msg.sender, "the function can only be called by owner");
        _;
    }
}