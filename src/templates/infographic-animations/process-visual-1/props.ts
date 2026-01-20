export type Section1Props = {
    heading: string;
    items: string[]; // min 2, max 4 (we'll just render however many we get)
};

export type Section2Item = {
    text: string;
    icon: string;
};

export type Section3Item = {
    text: string;
    icon: string;
};

export type ProcessVisual1Props = {
    duration: number; // seconds, e.g. 1.5
    section1: Section1Props;
    section2: Section2Item[]; // min 2, max 4 recommended
    section3: Section3Item[]; // min 2, max 4 recommended
};