import { Menu, type MantineColorScheme, useMantineColorScheme } from '@mantine/core';
import { IconCheck, IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react';

const options: { value: MantineColorScheme; label: string; Icon: typeof IconSun }[] = [
    { value: 'auto', label: '跟随系统', Icon: IconDeviceDesktop },
    { value: 'light', label: '浅色', Icon: IconSun },
    { value: 'dark', label: '深色', Icon: IconMoon },
];

export const NavColorScheme = () => {
    const { colorScheme, setColorScheme } = useMantineColorScheme();
    const current = options.find(option => option.value === colorScheme) ?? options[0];

    return (
        <Menu.Sub>
            <Menu.Sub.Target>
                <Menu.Sub.Item leftSection={<current.Icon size={16} />}>
                    {current.label}
                </Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
                {options.map(({ value, label, Icon }) => (
                    <Menu.Item
                        key={value}
                        leftSection={<Icon size={16} />}
                        rightSection={colorScheme === value ? <IconCheck size={16} /> : null}
                        onClick={() => setColorScheme(value)}
                    >
                        {label}
                    </Menu.Item>
                ))}
            </Menu.Sub.Dropdown>
        </Menu.Sub>
    );
};
