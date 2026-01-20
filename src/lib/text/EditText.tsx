import React from 'react';

export type EditTextProps = {
    value: string;
    isEditing?: boolean;
    className?: string;
    style?: React.CSSProperties;
};

export const EditText: React.FC<EditTextProps> = ({
    value,
    className,
    style,
}) => {
    return (
        <span
            className={className}
            style={style}
        >
            {value}
        </span>
    );
};