const checkersDict = {
    required: {
        test: (value) => value.trim() !== "",
        message: "Заполните поле",
    },
    positive: {
        test: (value) => isFinite(+value) && +value > 0,
        message: "Введите положительное число",
    },
    date: {
        test: (value) => !isNaN(Date.parse(value)),
        message: "Укажите корректную дату",
    },
};

export function validate(formData, rules, form) {
    return Object.entries(rules)
        .map(([field, checkers]) => {
            const value = formData.get(field) || "";
            const failedChecker = checkers.find(
                (checker) => !checkersDict[checker].test(value)
            );

            form.querySelector(`.${field}-error`).textContent = failedChecker
                ? checkersDict[failedChecker].message
                : "";

            return !failedChecker;
        })
        .every((isValid) => isValid);
}
