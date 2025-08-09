SET @row_number = 0;
UPDATE categorylearnings
SET orderIndex = (@row_number := @row_number + 1)