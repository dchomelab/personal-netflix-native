import React, {useEffect, useRef, useState} from 'react';
import {Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TVFocusGuideView, View} from 'react-native';
import {Search, X} from 'lucide-react-native';

type Item = {id:number; media_type?:string; title?:string; name?:string; poster_path?:string|null; release_date?:string; first_air_date?:string};
const IMG='https://image.tmdb.org/t/p/';
const title=(item:Item)=>item.title||item.name||'Untitled';

export default function SearchSheet({query,results,onQueryChange,onSelect,onClose}: {query:string;results:Item[];onQueryChange:(value:string)=>void;onSelect:(item:Item)=>void;onClose:()=>void}) {
 const input=useRef<TextInput>(null);
 const [focused,setFocused]=useState<number|null>(null);
 const [inputFocused,setInputFocused]=useState(false);
 const [closeFocused,setCloseFocused]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>input.current?.focus(),120);return()=>clearTimeout(timer);},[]);
 return <View style={styles.overlay}>
  <Pressable accessibilityLabel="Close search" focusable={false} onPress={onClose} style={StyleSheet.absoluteFill}/>
  <TVFocusGuideView autoFocus trapFocusLeft trapFocusRight trapFocusUp trapFocusDown style={styles.guide}>
   <View style={styles.panel}>
    <View style={[styles.searchBar,inputFocused&&styles.searchBarFocused]}>
     <Search size={22} color="#a3aab5"/>
     <TextInput ref={input} value={query} onChangeText={onQueryChange} onFocus={()=>setInputFocused(true)} onBlur={()=>setInputFocused(false)} placeholder="Search movies and TV shows" placeholderTextColor="#858b94" style={styles.input} autoCapitalize="none" returnKeyType="search" onSubmitEditing={()=>{}} />
     <Pressable focusable accessibilityLabel={query?'Clear search':'Close search'} onFocus={()=>setCloseFocused(true)} onBlur={()=>setCloseFocused(false)} onPress={query?()=>onQueryChange(''):onClose} style={[styles.close,closeFocused&&styles.closeFocused]}><X size={20} color={closeFocused?'#f5a20a':'#f5f5f5'}/></Pressable>
    </View>
    <ScrollView style={styles.results} contentContainerStyle={styles.resultsContent} showsVerticalScrollIndicator>
     {results.map(item=>{const media=item.media_type==='tv'?'TV':'Movie';const year=(item.release_date||item.first_air_date||'').slice(0,4);return <Pressable key={`${item.media_type}-${item.id}`} focusable onFocus={()=>setFocused(item.id)} onBlur={()=>setFocused(null)} onPress={()=>onSelect(item)} style={[styles.result,focused===item.id&&styles.resultFocused]}>
      <Image source={{uri:`${IMG}w185${item.poster_path||''}`}} style={styles.poster}/>
      <View style={styles.copy}><Text numberOfLines={1} style={styles.resultTitle}>{title(item)}</Text><Text style={styles.meta}>{media}{year?` • ${year}`:''}</Text></View>
     </Pressable>})}
     {!!query.trim()&&query.trim().length>=2&&results.length===0&&<Text style={styles.empty}>No results found</Text>}
    </ScrollView>
   </View>
  </TVFocusGuideView>
 </View>;
}
const styles=StyleSheet.create({overlay:{...StyleSheet.absoluteFillObject,zIndex:20,backgroundColor:'rgba(0,0,0,0.68)',alignItems:'center',justifyContent:'center'},guide:{width:'68%',height:'86%'},panel:{flex:1,backgroundColor:'#171717',borderColor:'#292929',borderWidth:1,borderRadius:8,overflow:'hidden'},searchBar:{height:68,flexDirection:'row',alignItems:'center',gap:15,paddingHorizontal:18,borderBottomWidth:1,borderBottomColor:'#292929'},searchBarFocused:{borderBottomColor:'#f5a20a'},input:{flex:1,height:58,color:'#f5f5f5',fontSize:18,paddingVertical:0},close:{width:42,height:42,alignItems:'center',justifyContent:'center',borderRadius:5,borderWidth:2,borderColor:'transparent'},closeFocused:{borderColor:'#f5a20a',backgroundColor:'#24211b'},results:{flex:1},resultsContent:{paddingHorizontal:16,paddingVertical:8},result:{height:78,flexDirection:'row',alignItems:'center',gap:16,padding:7,borderRadius:5,marginBottom:2,borderWidth:2,borderColor:'transparent'},resultFocused:{borderColor:'#f5a20a',backgroundColor:'#24211b'},poster:{width:46,height:64,borderRadius:3,backgroundColor:'#303030'},copy:{flex:1},resultTitle:{fontSize:17,fontWeight:'600',color:'#f5f5f5'},meta:{fontSize:15,color:'#a3aab5',marginTop:3},empty:{color:'#a3aab5',fontSize:18,textAlign:'center',marginTop:32}});
