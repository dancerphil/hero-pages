import { useState, useEffect, type CSSProperties } from 'react';
import { Combobox, Input, InputBase, TextInput, useCombobox } from '@mantine/core';
import { match } from 'pinyin-pro';
import { List } from 'react-window';
import { useFieldValue, useFormContext } from '@hero-u/form-core';
import { loadStocks, useStocks, useStocksLoading } from '@/agents/regions/stock';
import type { Stock } from '@/agents/api/stock';

interface StockSelectProps {
    path: (string | number)[];
}

const ITEM_HEIGHT = 36;
const MAX_HEIGHT = 300;

const Row = ({ index, style, data }: { index: number; style: CSSProperties; data: Stock[] }) => {
    const stock = data[index];
    const { ts_code, name } = stock;
    const value = `${name}（${ts_code}）`;

    return (
        <Combobox.Option
            key={value}
            value={value}
            style={style}
        >
            {value}
        </Combobox.Option>
    );
};

export const StockSelect = ({ path }: StockSelectProps) => {
    const loading = useStocksLoading();
    const stocks = useStocks();
    const form = useFormContext();
    const topic = useFieldValue<string>(path);
    const combobox = useCombobox();

    const [search, setSearch] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    useEffect(
        () => {
            loadStocks();
        },
        [],
    );

    const filteredStocks = stocks.filter((stock) => {
        if (!search) return true;
        const searchText = search.toLowerCase();
        const { name, ts_code, cnspell } = stock;
        return (
            name.toLowerCase().includes(searchText)
            || ts_code.toLowerCase().includes(searchText)
            || cnspell.toLowerCase().includes(searchText)
            || Boolean(match(name, searchText))
        );
    });

    const handleEnterSearch = () => {
        setIsSearching(true);
        setSearch('');
        combobox.openDropdown();
    };

    const handleExitSearch = () => {
        setIsSearching(false);
        setSearch('');
        combobox.closeDropdown();
    };

    const listHeight = Math.min(filteredStocks.length * ITEM_HEIGHT, MAX_HEIGHT);

    return (
        <Combobox
            store={combobox}
            onOptionSubmit={(value) => {
                form.setFieldValue(path, value);
                handleExitSearch();
            }}
            disabled={loading}
        >
            <Combobox.Target>
                {isSearching ? (
                    <TextInput
                        value={search}
                        onChange={e => setSearch(e.currentTarget.value)}
                        onBlur={handleExitSearch}
                        placeholder="搜索股票..."
                        disabled={loading}
                        autoFocus
                    />
                ) : (
                    <InputBase
                        component="button"
                        type="button"
                        pointer
                        rightSection={<Combobox.Chevron />}
                        onClick={handleEnterSearch}
                        disabled={loading}
                    >
                        {topic || <Input.Placeholder>输入分析主题（如：贵州茅台、比亚迪、宁德时代等）...</Input.Placeholder>}
                    </InputBase>
                )}
            </Combobox.Target>

            <Combobox.Dropdown>
                <Combobox.Options>
                    {filteredStocks.length > 0 ? (
                        <List
                            style={{ height: listHeight }}
                            rowComponent={Row}
                            rowCount={filteredStocks.length}
                            rowHeight={ITEM_HEIGHT}
                            // @ts-expect-error
                            rowProps={{ data: filteredStocks }}
                        />
                    ) : (
                        <Combobox.Empty>没有找到结果</Combobox.Empty>
                    )}
                </Combobox.Options>
            </Combobox.Dropdown>
        </Combobox>
    );
};
