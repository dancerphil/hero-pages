import type { ReactNode } from 'react';
import { FormProvider } from '@hero-u/form-core';
import type { Scene } from '@/agents/shared/ChatScene';
import { setDiscussionDraft, useDiscussionDraft } from '@/agents/regions/discussionDraft';

interface Props {
    scene: Scene | undefined;
    children: ReactNode;
}

export const OperationsContext = ({ scene, children }: Props) => {
    const { params } = useDiscussionDraft();

    return (
        <FormProvider
            key={scene?.uuid}
            initialValues={{
                params: params,
                paramsSegments: scene?.paramsSegments ?? [],
            }}
            onValuesChange={({ params: nextParams }) => {
                setDiscussionDraft(draft => ({ ...draft, params: nextParams }));
            }}
        >
            {children}
        </FormProvider>
    );
};
