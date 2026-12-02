import { Badge } from './UiCore';

export const Beta = () => {
    return (
        <Badge
            color="pink"
            tooltip="仍在开发中，意味着界面和功能有可能发生较大的变动，且不一定会得到兼容"
        >
            Beta
        </Badge>
    );
};
