
import bugImg from '../../assets/bug.jpg';
import microscopeImg from '../../assets/micro.png';
import gearImg from '../../assets/gear.png';
import centerLogoImg from '../../assets/download.jpg';

export type EditIconProps = {
    icon: string;               // e.g. "bug", "microscope", "settings", "center-logo"
    size?: number;
    className?: string;
    style?: React.CSSProperties;
};

const ICON_MAP: Record<string, string> = {
    bug: bugImg,
    microscope: microscopeImg,
    settings: gearImg,
    'center-logo': centerLogoImg,
};

export const EditIcon: React.FC<EditIconProps> = ({
    icon,
    size = 32,
    className,
    style,
}) => {
    const src = ICON_MAP[icon];

    if (src) {
        return (
            <img
                src={src}
                className={className}
                style={{
                    width: size,
                    height: size,
                    objectFit: 'contain',
                    ...style,
                }}
            />
        );
    }

    // Fallback if no image found for icon key
    const label = icon.slice(0, 2).toUpperCase();

    return (
        <div
            className={className}
            style={{
                width: size,
                height: size,
                borderRadius: size / 4,
                backgroundColor: '#e3f2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: size * 0.45,
                fontWeight: 600,
                color: '#175cd3',
                ...style,
            }}
        >
            {label}
        </div>
    );
};