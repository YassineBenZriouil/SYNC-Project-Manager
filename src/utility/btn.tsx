
import type { ButtonHTMLAttributes, MouseEventHandler } from "react";

type BtnProps = {
    /** Button label. */
    in: string;
    onClick?: MouseEventHandler<HTMLButtonElement>;
    type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
};

export default function Btn(props: BtnProps) {
    return (
        <button
            type={props.type}
            onClick={props.onClick}
            className="self-center  md:self-start bg-amber-400 text-blue-950  px-8 py-3 rounded-md font-semibold text-lg hover:scale-110 transition duration-200 cursor-pointer"
        >
            {props.in}
        </button>
    );
}
