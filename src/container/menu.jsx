const accessMenu = ({ PERMISSIONS }) => {
    const  menuItems = [],
        menuprojectItems = [],
        zones = [1, 2, 3, 4, 5, 6];

    const _checkPermission = (data) => {
        if (Array.isArray(PERMISSIONS)) {
            const permission = PERMISSIONS.find((item) => item.menu_name === data && item.permission_view === 1)
            return permission !== undefined
        }
        return false
    }
    if (_checkPermission("หน้าหลัก")) {
        menuItems.push({
            tag: "NavItem",
            name: "หน้าหลัก",
            icon: "pi pi-home",
            to: "/"
        })
    }
    if (_checkPermission("ปริมาณการใช้ไฟฟ้า")) {
        menuItems.push({
            tag: "NavItem",
            name: "สรุปรายงาน",
            icon: "pi pi-file-excel",
            to: "/history"
        })
    }
     if (_checkPermission("เสาไฟอัจฉริยะ")) {
        menuItems.push({
            tag: "NavItem",
            name: "เสาไฟอัจฉริยะ",
            icon: "pi pi-bolt",
            to: "/solar"
        })
    }
    if (_checkPermission("โซน")) {
        zones.forEach(zone => {
            menuprojectItems.push({
                tag: "NavItem",
                name: `โซนที่ ${zone}`,
                to: `/zone/${zone}`
            });
        });
    }

    return { menuprojectItems, menuItems }
}


export default accessMenu
