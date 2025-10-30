/* Logic cho trang Shop */

// 1. Chờ cho cây DOM sẵn sàng

/**
 * Task 2a: Tải dữ liệu từ file JSON và render ra DOM
 * Sử dụng async/await để xử lý bất đồng bộ
 */
async function loadProducts() {
    
    // 2. Lấy DOM Target
    const productListContainer = document.getElementById('product-list');
    
    try {
        // 3. Sử dụng Fetch API để đọc file JSON
        // Đường dẫn '../data/products.json' là tương đối từ file HTML
        const response = await fetch('../data/products.json');
        
        // Kiểm tra xem request có thành công không
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        
        // Xóa nội dung "Đang tải..."
        productListContainer.innerHTML = ''; 
        
        // 4. Lặp qua mảng dữ liệu
        products.forEach(product => {
            // 5. [HỌC THUẬT] Tạo các phần tử DOM (Không dùng innerHTML)
            // Đây là cách làm chuẩn, tuân thủ đúng yêu cầu "sử dụng mô hình DOM"
            
            // Tạo thẻ <div> cha cho card
            const productCard = document.createElement('div');
            productCard.className = 'product-card';

            productCard.setAttribute('data-name', product.name);
            productCard.setAttribute('data-price', product.price);
            
            // Tạo ảnh
            const img = document.createElement('img');
            img.src = product.image;
            img.alt = product.name;
            
            // Tạo <div> bọc thông tin (tên, giá, nút)
            const infoDiv = document.createElement('div');
            infoDiv.className = 'product-info';
            
            // Tạo tên (h3)
            const name = document.createElement('h3');
            name.className = 'product-name';
            name.textContent = product.name;
            
            // Tạo giá (p)
            const price = document.createElement('p');
            price.className = 'product-price';
            // [HỌC THUẬT] Sử dụng Intl.NumberFormat để định dạng tiền tệ
            // chuẩn bản địa (locale) Việt Nam -> 10.000.000 ₫
            price.textContent = new Intl.NumberFormat('vi-VN', { 
                style: 'currency', 
                currency: 'VND' 
            }).format(product.price);
            
            // Tạo nút "Thêm vào giỏ"
            const button = document.createElement('button');
            button.className = 'add-to-cart-btn';
            button.textContent = 'Thêm vào giỏ';

            // [Task 2b] Gắn dữ liệu (data) vào nút để xử lý sau
            button.setAttribute('data-id', product.id);
            button.setAttribute('data-name', product.name);
            button.setAttribute('data-price', product.price);

            // 6. [HỌC THUẬT] Gắn (Append) các phần tử con vào cha
            infoDiv.appendChild(name);
            infoDiv.appendChild(price);
            infoDiv.appendChild(button);
            
            productCard.appendChild(img);
            productCard.appendChild(infoDiv);
            
            // Gắn card sản phẩm hoàn chỉnh vào container
            productListContainer.appendChild(productCard);
        });

    } catch (error) {
        console.error('Không thể tải file products.json:', error);
        productListContainer.innerHTML = '<p>Lỗi: Không thể tải danh sách sản phẩm. Vui lòng kiểm tra console.</p>';
    }
}

/* --- [TASK 2B] LOGIC GIỎ HÀNG & LOCALSTORAGE --- */

/**
 * [HÀM CHÍNH] Xử lý sự kiện khi click vào nút "Thêm vào giỏ"
 * (Sử dụng Event Delegation)
 * @param {Event} event - Đối tượng sự kiện click
 */
function handleAddToCart(event) {
    // 1. Kiểm tra xem phần tử được click có phải là nút .add-to-cart-btn không
    const button = event.target.closest('.add-to-cart-btn');
    
    if (button) {
        // 2. Lấy dữ liệu sản phẩm từ thuộc tính 'data-*' (đã gắn ở Task 2a)
        const productId = button.getAttribute('data-id');
        const productName = button.getAttribute('data-name');
        // Chuyển giá về dạng số để lưu trữ
        const productPrice = parseFloat(button.getAttribute('data-price'));

        // 3. Lấy giỏ hàng hiện tại từ localStorage
        let cart = getCart();

        // 4. Tìm xem sản phẩm đã có trong giỏ hàng chưa
        const existingProduct = cart.find(item => item.id === productId);

        if (existingProduct) {
            // Nếu đã có, chỉ tăng số lượng
            existingProduct.quantity += 1;
        } else {
            // Nếu chưa có, thêm sản phẩm mới vào giỏ hàng
            const newProduct = {
                id: productId,
                name: productName,
                price: productPrice,
                quantity: 1
            };
            cart.push(newProduct);
        }

        // 5. Lưu giỏ hàng mới vào localStorage
        saveCart(cart);

        // 6. Cập nhật số lượng hiển thị trên icon giỏ hàng
        updateCartCount();

        // (Tùy chọn) Thông báo cho người dùng
        alert(`Đã thêm "${productName}" vào giỏ hàng!`);
    }
}

/**
 * [HÀM HỖ TRỢ 1] Lấy giỏ hàng từ localStorage
 * @returns {Array} Mảng các đối tượng sản phẩm trong giỏ hàng
 */
function getCart() {
    // Lấy chuỗi JSON từ localStorage
    const cartString = localStorage.getItem('cart');
    
    // Nếu có dữ liệu, chuyển chuỗi JSON thành mảng/đối tượng JavaScript
    if (cartString) {
        try {
            return JSON.parse(cartString);
        } catch (e) {
            console.error('Lỗi khi parse JSON từ localStorage:', e);
            return []; // Trả về mảng rỗng nếu JSON bị lỗi
        }
    }
    // Nếu không có dữ liệu, trả về mảng rỗng
    return [];
}

/**
 * [HÀM HỖ TRỢ 2] Lưu giỏ hàng vào localStorage
 * @param {Array} cart - Mảng giỏ hàng cần lưu
 */
function saveCart(cart) {
    // Chuyển mảng/đối tượng JavaScript thành chuỗi JSON
    const cartString = JSON.stringify(cart);
    // Lưu vào localStorage
    localStorage.setItem('cart', cartString);
}

/**
 * [HÀM HỖ TRỢ 3] Cập nhật số lượng trên icon giỏ hàng
 */
function updateCartCount() {
    const cart = getCart();
    const cartCountElement = document.getElementById('cart-count');
    
    // Tính tổng số lượng (sum of quantities)
    let totalCount = 0;
    cart.forEach(item => {
        totalCount += item.quantity;
    });

    // 
    if (cartCountElement) {
        cartCountElement.textContent = totalCount;
    }
}

/* --- [TASK 2C] LOGIC MODULE TÍNH TOÁN (BÀI 37) --- */

/**
 * [HÀM CHÍNH 1] Xử lý sự kiện khi click vào thẻ sản phẩm
 * @param {Event} event - Đối tượng sự kiện click
 */
function handleSelectProductForCalc(event) {
    // 1. Kiểm tra xem có phải click vào nút "Thêm" không
    // Nếu đúng -> bỏ qua, để cho hàm handleAddToCart() xử lý
    if (event.target.closest('.add-to-cart-btn')) {
        return;
    }

    // 2. Tìm thẻ .product-card cha gần nhất
    const card = event.target.closest('.product-card');

    if (card) {
        // 3. Lấy dữ liệu từ thuộc tính 'data-*' (đã gắn ở Bước 1)
        const name = card.getAttribute('data-name');
        const price = card.getAttribute('data-price');

        // 4. [THAO TÁC DOM] Gán giá trị vào các ô input
        document.getElementById('calc-product-name').value = name;
        document.getElementById('calc-price').value = price;

        // 5. [QUAN TRỌNG] Gọi hàm tính toán ngay lập tức
        // để cập nhật "Thành tiền" với số lượng hiện tại
        calculateTotal();
    }
}


function calculateTotal() {
    // 1. [ĐỌC DOM] Lấy giá trị từ các ô input
    // Dùng '|| 0' để tránh lỗi NaN nếu ô rỗng
    const price = parseFloat(document.getElementById('calc-price').value) || 0;
    const quantity = parseInt(document.getElementById('calc-quantity').value) || 0;

    // 2. Tính toán
    const total = price * quantity;

    // 3. [GHI DOM] Cập nhật giá trị cho ô Thành tiền
    const totalElement = document.getElementById('calc-total');
    
    // 4. [HỌC THUẬT] Định dạng tiền tệ cho đẹp
    totalElement.value = new Intl.NumberFormat('vi-VN', { 
        style: 'currency', 
        currency: 'VND' 
    }).format(total);
}

document.addEventListener('DOMContentLoaded', function() {
    
    // Gọi hàm chính để tải sản phẩm
    loadProducts();

    updateCartCount();

    // [TASK 2B - MỚI] Gắn bộ lắng nghe sự kiện cho các nút "Thêm vào giỏ"
    // Kỹ thuật: Event Delegation (Ủy quyền sự kiện)
    const productListContainer = document.getElementById('product-list');
    productListContainer.addEventListener('click', handleAddToCart);
    
    productListContainer.addEventListener('click', handleSelectProductForCalc);
    const quantityInput = document.getElementById('calc-quantity');
    quantityInput.addEventListener('input', calculateTotal);
});