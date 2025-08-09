-- Insert crypto-related categories
INSERT INTO quizcategories (name)
VALUES ('Blockchain'),
    ('Cryptocurrency Markets'),
    ('DeFi'),
    ('NFTs'),
    ('Mining'),
    ('Web3 & Security');
-- Insert crypto-related questions
INSERT INTO questions (category_id, question_text)
VALUES -- Blockchain
    (1, 'What is Proof of Work?'),
    (
        1,
        'Which network is best known for Smart Contracts?'
    ),
    -- Cryptocurrency Markets
    (2, 'What influences Bitcoin price the most?'),
    (
        2,
        'What is the maximum number of Bitcoins that will ever exist?'
    ),
    -- DeFi
    (3, 'What is Yield Farming?'),
    (3, 'Which protocol introduced Flash Loans?'),
    -- NFTs
    (4, 'What does NFT stand for?'),
    (
        4,
        'Which blockchain is the most popular for NFTs?'
    ),
    -- Mining
    (5, 'Which consensus mechanism does Bitcoin use?'),
    (5, 'What is a mining pool?'),
    -- Web3 & Security
    (6, 'What is a private key used for?'),
    (6, 'What is a DAO?');
-- Insert answers for each question
-- Question 1: What is Proof of Work?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (
        1,
        'A consensus mechanism that requires computational work',
        true
    ),
    (1, 'A cryptographic algorithm', false),
    (1, 'A type of cryptocurrency wallet', false),
    (1, 'A smart contract standard', false);
-- Question 2: Smart Contracts Network
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (2, 'Ethereum', true),
    (2, 'Bitcoin', false),
    (2, 'Solana', false),
    (2, 'Litecoin', false);
-- Question 3: What influences Bitcoin price the most?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (3, 'Supply and demand', true),
    (3, 'Mining difficulty', false),
    (3, 'Network hash rate', false),
    (3, 'Energy consumption', false);
-- Question 4: Maximum number of Bitcoins
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (4, '21 million', true),
    (4, '100 million', false),
    (4, 'Unlimited', false),
    (4, '42 million', false);
-- Question 5: What is Yield Farming?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (
        5,
        'A strategy to maximize crypto returns by lending or staking assets',
        true
    ),
    (5, 'A new DeFi token', false),
    (5, 'A cryptographic encryption method', false),
    (5, 'A type of cold wallet', false);
-- Question 6: Flash Loans Protocol
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (6, 'Aave', true),
    (6, 'Uniswap', false),
    (6, 'MakerDAO', false),
    (6, 'Curve Finance', false);
-- Question 7: What does NFT stand for?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (7, 'Non-Fungible Token', true),
    (7, 'Next Future Tech', false),
    (7, 'Networked Finance Transaction', false),
    (7, 'New Form of Trade', false);
-- Question 8: NFT blockchain
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (8, 'Ethereum', true),
    (8, 'Bitcoin', false),
    (8, 'Solana', false),
    (8, 'Cardano', false);
-- Question 9: Bitcoin consensus mechanism
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (9, 'Proof of Work', true),
    (9, 'Proof of Stake', false),
    (9, 'Delegated Proof of Stake', false),
    (9, 'Byzantine Fault Tolerance', false);
-- Question 10: What is a mining pool?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (
        10,
        'A group of miners combining their computing power to share rewards',
        true
    ),
    (
        10,
        'A place where new cryptocurrencies are created',
        false
    ),
    (
        10,
        'A special type of cold storage wallet',
        false
    ),
    (10, 'A decentralized lending protocol', false);
-- Question 11: What is a private key used for?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (
        11,
        'To sign transactions and access funds in a crypto wallet',
        true
    ),
    (
        11,
        'To publicly share your wallet address',
        false
    ),
    (
        11,
        'To mine new blocks in the blockchain',
        false
    ),
    (11, 'To confirm a transaction on a DEX', false);
-- Question 12: What is a DAO?
INSERT INTO answers (question_id, answer_text, is_correct)
VALUES (
        12,
        'A Decentralized Autonomous Organization',
        true
    ),
    (12, 'A digital asset exchange', false),
    (12, 'A blockchain oracle', false),
    (12, 'A privacy-focused cryptocurrency', false);