import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  isLoading: boolean;
  hasError: boolean;
  isEmpty: boolean;
  emptyMessage: string;
  children?: ReactNode;
};

export function CapabilityCard({ title, description, isLoading, hasError, isEmpty, emptyMessage, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {isLoading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {hasError && <p role="alert">Unable to load {title.toLowerCase()}.</p>}
        {!isLoading && !hasError && isEmpty && <p>{emptyMessage}</p>}
        {!isLoading && !hasError && !isEmpty && children}
      </div>
    </section>
  );
}
