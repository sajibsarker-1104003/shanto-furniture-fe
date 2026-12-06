export const currentModuleProductId = () => {
    let id;

    const product = localStorage.getItem('currentModule');

    switch (product) {
        case 'enterprise':
            id = 1;
            break;
    
        case 'project':
            id = 2;
            break;
    }

    return id;
}
