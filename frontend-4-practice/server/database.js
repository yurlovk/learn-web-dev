const now = new Date();

export const database = {
    today: {
        day: now.getDate(),
        month: now.getMonth(),
        year: now.getFullYear(),
    },

    slotsEvenDay: [
        { time: "10:00", available: true },
        { time: "11:30", available: false },
        { time: "13:00", available: false },
        { time: "14:30", available: true },
        { time: "16:00", available: true },
        { time: "17:30", available: true },
    ],

    slotsOddDay: [
        { time: "10:00", available: true },
        { time: "11:30", available: true },
        { time: "13:00", available: true },
        { time: "14:30", available: false },
        { time: "16:00", available: true },
        { time: "17:30", available: false },
    ],
};
