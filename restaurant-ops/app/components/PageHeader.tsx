interface PageHeaderProps {
    title: string;
    description: string;
    icon?: string;
}

export function PageHeader({ title, description, icon }: PageHeaderProps) {
    return (
        <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                {icon && <span className="text-3xl">{icon}</span>}
                {title}
            </h1>
            <p className="text-slate-600">{description}</p>
        </header>
    );
}
