import { useEffect, useRef, useState } from 'react';
import { Rect } from '../types';

export const useBbox = () => {
    const ref = useRef<HTMLElement | null>(null);
    const [bbox, setBbox] = useState<Rect>({
        x: 0, y: 0
    });

    const set = () => {
        const r = ref?.current?.getBoundingClientRect() ?? { x: 0, y: 0 };
        setBbox({
            x: r.x,
            y: r.y
        });
    };

    // biome-ignore lint/correctness/useExhaustiveDependencies: add the resize listener once; set() only uses the ref and a state setter
    useEffect(() => {
        set();
        window.addEventListener('resize', set);
        return () => window.removeEventListener('resize', set);
    }, []);

    return [bbox, ref];
};
