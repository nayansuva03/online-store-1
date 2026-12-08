import { useRef } from "react";

// Enter moves to the next field; on the last field it submits the form
export default function useEnterToNext(fieldCount) {
    const refs = useRef([]);

    const setRef = (index) => (el) => {
        refs.current[index] = el;
    };

    const onKeyDown = (index) => (e) => {
        if (e.key !== "Enter") return;
        const isLast = index === fieldCount - 1;
        if (!isLast) {
            e.preventDefault();
            refs.current[index + 1]?.focus();
        }
    };

    return { setRef, onKeyDown };
}
