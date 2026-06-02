import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Button, ScrollView, TouchableOpacity, Alert, Modal, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { WebView } from 'react-native-webview';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset } from 'expo-asset';

const logoSource = require('./assets/logo.png');

const Icons = {
  receipt: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#235F26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1Z"></path><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path><path d="M12 17.5v-11"></path></svg>`,
  calendar: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#235F26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg>`,
  store: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#235F26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"></path><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"></path><path d="M2 7h20"></path><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"></path></svg>`,
  mapPin: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#235F26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
  phone: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#235F26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`
};

const BillGenerator = () => {
  const getTodayDate = () => {
    const d = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  const [date, setDate] = useState(getTodayDate());
  const [storeName, setStoreName] = useState("DawaVale Pharmaceutical Shop");
  const [address, setAddress] = useState("Maunath Bhanjan, Mau, UP");
  const [phone, setPhone] = useState("918604363218");

  const [showPreview, setShowPreview] = useState(false);
  
  const [items, setItems] = useState([
    { name: "", qty: "1", rate: "0" }
  ]);

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { name: "", qty: "1", rate: "0" }]);
  };

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.qty || 0) * parseFloat(item.rate || 0)), 0);
  const totalAmount = subtotal;

  const numberToWords = (num) => {
    if (num === 0) return "Rupees Zero Only";
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const convertWhole = (n) => {
      if ((n = n.toString()).length > 9) return 'Overflow';
      let nString = ('000000000' + n).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
      if (!nString) return '';
      let str = '';
      str += (nString[1] != 0) ? (a[Number(nString[1])] || b[nString[1][0]] + ' ' + a[nString[1][1]]) + 'Crore ' : '';
      str += (nString[2] != 0) ? (a[Number(nString[2])] || b[nString[2][0]] + ' ' + a[nString[2][1]]) + 'Lakh ' : '';
      str += (nString[3] != 0) ? (a[Number(nString[3])] || b[nString[3][0]] + ' ' + a[nString[3][1]]) + 'Thousand ' : '';
      str += (nString[4] != 0) ? (a[Number(nString[4])] || b[nString[4][0]] + ' ' + a[nString[4][1]]) + 'Hundred ' : '';
      str += (nString[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(nString[5])] || b[nString[5][0]] + ' ' + a[nString[5][1]]) : '';
      return str;
    };

    let rupees = Math.floor(num);
    let paise = Math.round((num - rupees) * 100);
    let result = "Rupees " + convertWhole(rupees);
    if (paise > 0) {
      result += " and " + convertWhole(paise).replace(" and ", "") + "Paise";
    }
    return result + " Only";
  };

  const generateHTML = () => {
    // FIXED: Use Asset.fromModule safely on web instead of Image.resolveAssetSource
    const logoAsset = Asset.fromModule(logoSource);
    const logoUri = logoAsset.uri || logoSource;
    
    let itemsHtml = items.map(item => {
      const amount = (parseFloat(item.qty || 0) * parseFloat(item.rate || 0)).toFixed(2);
      return `
        <tr>
          <td>${item.name}</td>
          <td class="center">${item.qty}</td>
          <td class="right">${parseFloat(item.rate || 0).toFixed(2)}</td>
          <td class="right">${amount}</td>
        </tr>
      `;
    }).join('');

    return `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
            @page { margin: 15px; }
            body { font-family: 'Helvetica Neue', 'Helvetica', Arial, sans-serif; margin: 0; padding: 20px; color: #333; font-size: 14px; background: #f9f9f9; }
            .bill-wrapper { max-width: 800px; margin: 0 auto; background: #fff; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
            @media print {
              body { padding: 0; background: #fff; }
              .bill-wrapper { max-width: 100%; border: none; box-shadow: none; padding: 10px; margin: 0; }
            }
            .header-container { text-align: center; margin-bottom: 20px; }
            .header-container img { max-width: 250px; height: auto; margin-bottom: 5px; }
            
            .info-container { display: flex; justify-content: space-between; border-top: 1.5px solid #1a561f; border-bottom: 1.5px solid #1a561f; padding: 15px 0; margin-bottom: 20px; }
            .info-left, .info-right { width: 48%; }
            .info-item { display: flex; align-items: flex-start; margin-bottom: 12px; }
            .info-icon { margin-right: 12px; margin-top: 2px; }
            .info-text strong { display: block; font-size: 12px; color: #555; text-transform: uppercase; letter-spacing: 0.5px; }
            .info-text span { font-size: 14px; font-weight: bold; color: #000; }
            
            table { width: 100%; border-collapse: collapse; margin-bottom: 15px; border-radius: 6px; overflow: hidden; }
            th { background-color: #1a561f; color: white; padding: 10px 15px; text-align: left; font-size: 12px; font-weight: 600; }
            th.right { text-align: right; }
            th.center { text-align: center; }
            td { padding: 10px 15px; border-bottom: 1px solid #e0e0e0; border-left: 1px solid #e0e0e0; border-right: 1px solid #e0e0e0; font-size: 13px; color: #111; }
            tr:last-child td { border-bottom: 2px solid #e0e0e0; }
            td.right { text-align: right; }
            td.center { text-align: center; }
            
            .totals-container { display: flex; justify-content: flex-end; }
            .totals { width: 55%; }
            .total-row { display: flex; justify-content: space-between; padding: 5px 15px; font-weight: bold; font-size: 13px; color: #333; }
            .total-amount-box { background-color: #eaf1ea; border: 1px solid #1a561f; padding: 12px 15px; margin-top: 10px; border-radius: 6px; }
            .total-amount-row { display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; color: #1a561f; margin-bottom: 5px; }
            .words { font-size: 11px; font-style: italic; color: #555; font-weight: normal; text-align: center; line-height: 1.3; }
            
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #1a561f; padding-top: 15px; }
            .footer-text { font-size: 13px; color: #1a561f; font-weight: bold; margin-bottom: 5px; display: flex; align-items: center; justify-content: center; gap: 8px; }
            .footer-sub { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
          </style>
        </head>
        <body>
          <div class="bill-wrapper">
            <div class="header-container">
              <img src="${logoUri}" alt="DawaVale Logo" />
            </div>
          
          <div class="info-container">
            <div class="info-left">
              <div class="info-item">
                <div class="info-icon">${Icons.calendar}</div>
                <div class="info-text">
                  <strong>Date</strong>
                  <span>${date}</span>
                </div>
              </div>
              <div class="info-item">  
                <div class="info-icon">${Icons.phone}</div>
                <div class="info-text">
                  <span>${phone}</span>
                </div>
              </div>
            </div>
            <div class="info-right">
              <div class="info-item">
                <div class="info-icon">${Icons.store}</div>
                <div class="info-text">
                  <strong>Store</strong>
                  <span>${storeName}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">${Icons.mapPin}</div>
                <div class="info-text">
                  <span>${address}</span>
                </div>
              </div>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>ITEM NAME</th>
                <th class="center">QTY</th>
                <th class="right">RATE (₹)</th>
                <th class="right">AMOUNT (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          
          <div class="totals-container">
            <div class="totals">
              <div class="total-row">
                <span>SUBTOTAL</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div class="total-amount-box">
                <div class="total-amount-row">
                  <span>TOTAL AMOUNT</span>
                  <span>₹ ${totalAmount.toFixed(2)}</span>
                </div>
                <div class="words">(${numberToWords(totalAmount)})</div>
              </div>
            </div>
          </div>
          
          <div class="footer">
            <div class="footer-text">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a561f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
              Thank you! Visit Again.
            </div>
            <div class="footer-sub">THIS IS A COMPUTER GENERATED BILL.</div>
          </div>
          </div>
        </body>
      </html>
    `;
  };

  const printToFile = async () => {
    try {
      const html = generateHTML();
      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        console.log('File has been saved to:', uri);
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
    } catch (error) {
      console.error(error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to generate PDF');
      } else {
        alert('Failed to generate PDF');
      }
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Bill Generator</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bill Info</Text>
        <TextInput style={styles.input} placeholder="Date" value={date} onChangeText={setDate} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Store Info</Text>
        <TextInput style={styles.input} placeholder="Store Name" value={storeName} onChangeText={setStoreName} />
        <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
        <TextInput style={styles.input} placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items</Text>
        {items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <TextInput 
              style={[styles.input, { flex: 2, marginRight: 5 }]} 
              placeholder="Name" 
              value={item.name} 
              onChangeText={(val) => updateItem(index, 'name', val)} 
            />
            <TextInput 
              style={[styles.input, { flex: 1, marginRight: 5 }]} 
              placeholder="Qty" 
              value={item.qty} 
              onChangeText={(val) => updateItem(index, 'qty', val)} 
              keyboardType="numeric" 
            />
            <TextInput 
              style={[styles.input, { flex: 1, marginRight: 5 }]} 
              placeholder="Rate" 
              value={item.rate} 
              onChangeText={(val) => updateItem(index, 'rate', val)} 
              keyboardType="numeric" 
            />
            <TouchableOpacity onPress={() => removeItem(index)} style={styles.removeBtn}>
              <Text style={{color: 'white'}}>X</Text>
            </TouchableOpacity>
          </View>
        ))}
        <Button title="+ Add Item" onPress={addItem} color="#235F26" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Totals</Text>
        <View style={styles.totalRow}>
          <Text>Subtotal:</Text>
          <Text>₹ {subtotal.toFixed(2)}</Text>
        </View>

        <View style={[styles.totalRow, { marginTop: 10, borderTopWidth: 1, paddingTop: 10, borderColor: '#ccc' }]}>
          <Text style={{fontWeight: 'bold', fontSize: 18}}>Total:</Text>
          <Text style={{fontWeight: 'bold', fontSize: 18}}>₹ {totalAmount.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.previewBtn} onPress={() => setShowPreview(true)}>
          <Text style={styles.previewBtnText}>Preview Bill</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.generateBtn} onPress={printToFile}>
          <Text style={styles.generateBtnText}>Generate & Share PDF</Text>
        </TouchableOpacity>
      </View>
      
      <Modal visible={showPreview} animationType="slide" onRequestClose={() => setShowPreview(false)}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Bill Preview</Text>
          <TouchableOpacity onPress={() => setShowPreview(false)} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
        {Platform.OS === 'web' ? (
          <iframe 
            srcDoc={generateHTML()} 
            style={{ flex: 1, width: '100%', height: '100%', border: 'none' }} 
          />
        ) : (
          <WebView 
            source={{ html: generateHTML() }} 
            style={{ flex: 1 }}
            originWhitelist={['*']}
          />
        )}
        <View style={{ padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#eee' }}>
          <TouchableOpacity style={styles.generateBtn} onPress={() => { setShowPreview(false); printToFile(); }}>
            <Text style={styles.generateBtnText}>Generate PDF</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
};

const PdfManager = () => {
  const [pdfs, setPdfs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPdfs();
  }, []);

  const loadPdfs = async () => {
    try {
      const stored = await AsyncStorage.getItem('saved_pdfs');
      if (stored) {
        setPdfs(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const uploadPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const newPdf = {
          id: Date.now().toString(),
          name: file.name,
          uri: file.uri,
          size: file.size,
          date: new Date().toLocaleDateString(),
        };
        const updated = [...pdfs, newPdf];
        setPdfs(updated);
        await AsyncStorage.setItem('saved_pdfs', JSON.stringify(updated));
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const openPdf = async (uri) => {
    try {
      if (Platform.OS === 'web') {
        window.open(uri, '_blank');
      } else {
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
    } catch (e) {
      Alert.alert('Error', 'Cannot open PDF');
    }
  };

  const deletePdf = async (id) => {
    const updated = pdfs.filter(p => p.id !== id);
    setPdfs(updated);
    await AsyncStorage.setItem('saved_pdfs', JSON.stringify(updated));
  };

  const filteredPdfs = pdfs.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>PDF Manager</Text>
      
      <View style={styles.section}>
        <Button title="Upload PDF Document" onPress={uploadPdf} color="#235F26" />
      </View>

      <View style={styles.section}>
        <TextInput 
          style={styles.input} 
          placeholder="Search PDFs by name..." 
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <View style={{marginTop: 10}}>
          {filteredPdfs.length === 0 ? (
            <Text style={{textAlign: 'center', marginTop: 20, color: '#666', marginBottom: 20}}>No PDFs found.</Text>
          ) : (
            filteredPdfs.map(pdf => (
              <View key={pdf.id} style={styles.pdfItemRow}>
                <View style={{flex: 1, paddingRight: 10}}>
                  <Text style={{fontWeight: 'bold', fontSize: 14}} numberOfLines={1}>{pdf.name}</Text>
                  <Text style={{color: '#666', fontSize: 12}}>{pdf.date}</Text>
                </View>
                <TouchableOpacity onPress={() => openPdf(pdf.uri)} style={[styles.actionBtn, {backgroundColor: '#2196F3'}]}>
                  <Text style={{color: '#fff', fontSize: 12}}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deletePdf(pdf.id)} style={[styles.actionBtn, {backgroundColor: '#ff4444'}]}>
                  <Text style={{color: '#fff', fontSize: 12}}>Del</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('generator');

  return (
    <View style={{flex: 1, backgroundColor: '#f5f5f5'}}>
      <View style={{flex: 1}}>
        {activeTab === 'generator' ? <BillGenerator /> : <PdfManager />}
      </View>
      
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'generator' && styles.activeTab]} 
          onPress={() => setActiveTab('generator')}
        >
          <Text style={[styles.tabText, activeTab === 'generator' && styles.activeTabText]}>Bill Generator</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'manager' && styles.activeTab]} 
          onPress={() => setActiveTab('manager')}
        >
          <Text style={[styles.tabText, activeTab === 'manager' && styles.activeTabText]}>PDF Manager</Text>
        </TouchableOpacity>
      </View>
      
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#235F26',
    marginTop: 40,
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  removeBtn: {
    backgroundColor: '#ff4444',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  buttonContainer: {
    marginTop: 10,
    marginBottom: 20,
  },
  generateBtn: {
    backgroundColor: '#235F26',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  generateBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#235F26',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  previewBtnText: {
    color: '#235F26',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#f8f8f8',
    marginTop: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeBtn: {
    padding: 8,
  },
  closeBtnText: {
    color: '#ff4444',
    fontWeight: 'bold',
    fontSize: 16,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderColor: '#ddd',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  tab: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#235F26',
  },
  tabText: {
    color: '#666',
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#235F26',
  },
  pdfItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginLeft: 8,
  }
});
