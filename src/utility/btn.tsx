import type { ComponentPropsWithRef, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import Icon, { type IconName } from "../components/icon";

/**
 * YBZ buttons. One `primary` per context; secondary actions are `ghost`;
 * chrome actions are `plain`; destructive actions are `danger` (outlined,
 * never filled). Icon-only buttons need a `label` (used as aria-label and
 * tooltip).
 */
export type BtnVariant = "primary" | "ghost" | "plain" | "danger";

type CommonProps = {
    variant?: BtnVariant;
    icon?: IconName;
    /** Render as a square icon-only button; `label` becomes its accessible name. */
    iconOnly?: boolean;
    label?: string;
    block?: boolean;
    /** Ghost beside a primary: same height and radius as the primary. */
    pair?: boolean;
    className?: string;
    children?: ReactNode;
};

const classes = ({ variant = "primary", iconOnly, block, pair, className }: CommonProps) =>
    [
        "btn",
        `btn-${variant}`,
        iconOnly && "btn-icon",
        block && "btn-block",
        pair && variant === "ghost" && "btn-pair",
        className,
    ]
        .filter(Boolean)
        .join(" ");

const Content = ({ icon, iconOnly, label, children }: CommonProps) => (
    <>
        {icon && <Icon name={icon} size={16} />}
        {iconOnly ? <span className="sr-only">{label}</span> : children}
    </>
);

type BtnProps = CommonProps &
    Omit<ComponentPropsWithRef<"button">, "className" | "children">;

export default function Btn({
    variant,
    icon,
    iconOnly,
    label,
    block,
    pair,
    className,
    children,
    type = "button",
    ...rest
}: BtnProps) {
    return (
        <button
            type={type}
            className={classes({ variant, iconOnly, block, pair, className })}
            aria-label={iconOnly ? label : undefined}
            title={iconOnly ? label : undefined}
            {...rest}
        >
            <Content icon={icon} iconOnly={iconOnly} label={label}>
                {children}
            </Content>
        </button>
    );
}

type BtnLinkProps = CommonProps & Omit<LinkProps, "className" | "children">;

/** A router link styled as a button (never nest a <button> in a <Link>). */
export function BtnLink({
    variant,
    icon,
    iconOnly,
    label,
    block,
    pair,
    className,
    children,
    ...rest
}: BtnLinkProps) {
    return (
        <Link
            className={classes({ variant, iconOnly, block, pair, className })}
            aria-label={iconOnly ? label : undefined}
            title={iconOnly ? label : undefined}
            {...rest}
        >
            <Content icon={icon} iconOnly={iconOnly} label={label}>
                {children}
            </Content>
        </Link>
    );
}
