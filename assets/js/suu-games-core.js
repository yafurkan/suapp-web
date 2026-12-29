(function dartProgram(){function copyProperties(a,b){var t=Object.keys(a)
for(var s=0;s<t.length;s++){var r=t[s]
b[r]=a[r]}}function mixinPropertiesHard(a,b){var t=Object.keys(a)
for(var s=0;s<t.length;s++){var r=t[s]
if(!b.hasOwnProperty(r)){b[r]=a[r]}}}function mixinPropertiesEasy(a,b){Object.assign(b,a)}var z=function(){var t=function(){}
t.prototype={p:{}}
var s=new t()
if(!(Object.getPrototypeOf(s)&&Object.getPrototypeOf(s).p===t.prototype.p))return false
try{if(typeof navigator!="undefined"&&typeof navigator.userAgent=="string"&&navigator.userAgent.indexOf("Chrome/")>=0)return true
if(typeof version=="function"&&version.length==0){var r=version()
if(/^\d+\.\d+\.\d+\.\d+$/.test(r))return true}}catch(q){}return false}()
function inherit(a,b){a.prototype.constructor=a
a.prototype["$i"+a.name]=a
if(b!=null){if(z){Object.setPrototypeOf(a.prototype,b.prototype)
return}var t=Object.create(b.prototype)
copyProperties(a.prototype,t)
a.prototype=t}}function inheritMany(a,b){for(var t=0;t<b.length;t++){inherit(b[t],a)}}function mixinEasy(a,b){mixinPropertiesEasy(b.prototype,a.prototype)
a.prototype.constructor=a}function mixinHard(a,b){mixinPropertiesHard(b.prototype,a.prototype)
a.prototype.constructor=a}function lazy(a,b,c,d){var t=a
a[b]=t
a[c]=function(){if(a[b]===t){a[b]=d()}a[c]=function(){return this[b]}
return a[b]}}function lazyFinal(a,b,c,d){var t=a
a[b]=t
a[c]=function(){if(a[b]===t){var s=d()
if(a[b]!==t){A.eY(b)}a[b]=s}var r=a[b]
a[c]=function(){return r}
return r}}function makeConstList(a,b){if(b!=null)A.b(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var t=0;t<a.length;++t){convertToFastObject(a[t])}}var y=0
function instanceTearOffGetter(a,b){var t=null
return a?function(c){if(t===null)t=A.ct(b)
return new t(c,this)}:function(){if(t===null)t=A.ct(b)
return new t(this,null)}}function staticTearOffGetter(a){var t=null
return function(){if(t===null)t=A.ct(a).prototype
return t}}var x=0
function tearOffParameters(a,b,c,d,e,f,g,h,i,j){if(typeof h=="number"){h+=x}return{co:a,iS:b,iI:c,rC:d,dV:e,cs:f,fs:g,fT:h,aI:i||0,nDA:j}}function installStaticTearOff(a,b,c,d,e,f,g,h){var t=tearOffParameters(a,true,false,c,d,e,f,g,h,false)
var s=staticTearOffGetter(t)
a[b]=s}function installInstanceTearOff(a,b,c,d,e,f,g,h,i,j){c=!!c
var t=tearOffParameters(a,false,c,d,e,f,g,h,i,!!j)
var s=instanceTearOffGetter(c,t)
a[b]=s}function setOrUpdateInterceptorsByTag(a){var t=v.interceptorsByTag
if(!t){v.interceptorsByTag=a
return}copyProperties(a,t)}function setOrUpdateLeafTags(a){var t=v.leafTags
if(!t){v.leafTags=a
return}copyProperties(a,t)}function updateTypes(a){var t=v.types
var s=t.length
t.push.apply(t,a)
return s}function updateHolder(a,b){copyProperties(b,a)
return a}var hunkHelpers=function(){var t=function(a,b,c,d,e){return function(f,g,h,i){return installInstanceTearOff(f,g,a,b,c,d,[h],i,e,false)}},s=function(a,b,c,d){return function(e,f,g,h){return installStaticTearOff(e,f,a,b,c,[g],h,d)}}
return{inherit:inherit,inheritMany:inheritMany,mixin:mixinEasy,mixinHard:mixinHard,installStaticTearOff:installStaticTearOff,installInstanceTearOff:installInstanceTearOff,_instance_0u:t(0,0,null,["$0"],0),_instance_1u:t(0,1,null,["$1"],0),_instance_2u:t(0,2,null,["$2"],0),_instance_0i:t(1,0,null,["$0"],0),_instance_1i:t(1,1,null,["$1"],0),_instance_2i:t(1,2,null,["$2"],0),_static_0:s(0,null,["$0"],0),_static_1:s(1,null,["$1"],0),_static_2:s(2,null,["$2"],0),makeConstList:makeConstList,lazy:lazy,lazyFinal:lazyFinal,updateHolder:updateHolder,convertToFastObject:convertToFastObject,updateTypes:updateTypes,setOrUpdateInterceptorsByTag:setOrUpdateInterceptorsByTag,setOrUpdateLeafTags:setOrUpdateLeafTags}}()
function initializeDeferredHunk(a){x=v.types.length
a(hunkHelpers,v,w,$)}var J={
cx(a,b,c,d){return{i:a,p:b,e:c,x:d}},
cu(a){var t,s,r,q,p,o=a[v.dispatchPropertyName]
if(o==null)if($.cv==null){A.eQ()
o=a[v.dispatchPropertyName]}if(o!=null){t=o.p
if(!1===t)return o.i
if(!0===t)return a
s=Object.getPrototypeOf(a)
if(t===s)return o.i
if(o.e===s)throw A.i(A.cL("Return interceptor for "+A.e(t(a,o))))}r=a.constructor
if(r==null)q=null
else{p=$.c1
if(p==null)p=$.c1=v.getIsolateTag("_$dart_js")
q=r[p]}if(q!=null)return q
q=A.eU(a)
if(q!=null)return q
if(typeof a=="function")return B.K
t=Object.getPrototypeOf(a)
if(t==null)return B.A
if(t===Object.prototype)return B.A
if(typeof r=="function"){p=$.c1
if(p==null)p=$.c1=v.getIsolateTag("_$dart_js")
Object.defineProperty(r,p,{value:B.o,enumerable:false,writable:true,configurable:true})
return B.o}return B.o},
D(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.ag.prototype
return J.b2.prototype}if(typeof a=="string")return J.Z.prototype
if(a==null)return J.ah.prototype
if(typeof a=="boolean")return J.b1.prototype
if(Array.isArray(a))return J.h.prototype
if(typeof a!="object"){if(typeof a=="function")return J.G.prototype
if(typeof a=="symbol")return J.al.prototype
if(typeof a=="bigint")return J.aj.prototype
return a}if(a instanceof A.p)return a
return J.cu(a)},
eL(a){if(typeof a=="string")return J.Z.prototype
if(a==null)return a
if(Array.isArray(a))return J.h.prototype
if(typeof a!="object"){if(typeof a=="function")return J.G.prototype
if(typeof a=="symbol")return J.al.prototype
if(typeof a=="bigint")return J.aj.prototype
return a}if(a instanceof A.p)return a
return J.cu(a)},
d9(a){if(a==null)return a
if(Array.isArray(a))return J.h.prototype
if(typeof a!="object"){if(typeof a=="function")return J.G.prototype
if(typeof a=="symbol")return J.al.prototype
if(typeof a=="bigint")return J.aj.prototype
return a}if(a instanceof A.p)return a
return J.cu(a)},
ci(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.D(a).S(a,b)},
dg(a,b){return J.d9(a).D(a,b)},
bu(a){return J.D(a).gp(a)},
cA(a){return J.d9(a).gJ(a)},
dh(a){return J.D(a).gm(a)},
di(a,b){return J.D(a).au(a,b)},
a9(a){return J.D(a).h(a)},
b_:function b_(){},
b1:function b1(){},
ah:function ah(){},
ak:function ak(){},
H:function H(){},
bi:function bi(){},
az:function az(){},
G:function G(){},
aj:function aj(){},
al:function al(){},
h:function h(a){this.$ti=a},
b0:function b0(){},
bF:function bF(a){this.$ti=a},
aR:function aR(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
ai:function ai(){},
ag:function ag(){},
b2:function b2(){},
Z:function Z(){}},A={ck:function ck(){},
cw(a){var t,s
for(t=$.U.length,s=0;s<t;++s)if(a===$.U[s])return!0
return!1},
bI:function bI(a){this.a=a},
ac:function ac(){},
I:function I(){},
a_:function a_(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
R:function R(a,b,c){this.a=a
this.b=b
this.$ti=c},
ad:function ad(){},
a2:function a2(a){this.a=a},
de(a){var t=v.mangledGlobalNames[a]
if(t!=null)return t
return"minified:"+a},
f7(a,b){var t
if(b!=null){t=b.x
if(t!=null)return t}return u.p.b(a)},
e(a){var t
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
t=J.a9(a)
return t},
bj(a){var t,s=$.cI
if(s==null)s=$.cI=Symbol("identityHashCode")
t=a[s]
if(t==null){t=Math.random()*0x3fffffff|0
a[s]=t}return t},
bk(a){var t,s,r,q
if(a instanceof A.p)return A.w(A.aN(a),null)
t=J.D(a)
if(t===B.I||t===B.L||u.D.b(a)){s=B.p(a)
if(s!=="Object"&&s!=="")return s
r=a.constructor
if(typeof r=="function"){q=r.name
if(typeof q=="string"&&q!=="Object"&&q!=="")return q}}return A.w(A.aN(a),null)},
dB(a){var t,s,r
if(typeof a=="number"||A.cs(a))return J.a9(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.Q)return a.h(0)
t=$.df()
for(s=0;s<1;++s){r=t[s].bo(a)
if(r!=null)return r}return"Instance of '"+A.bk(a)+"'"},
J(a,b,c){var t,s,r={}
r.a=0
t=[]
s=[]
r.a=b.length
B.c.aj(t,b)
r.b=""
if(c!=null&&c.a!==0)c.P(0,new A.bR(r,s,t))
return J.di(a,new A.bE(B.N,0,t,s,0))},
dA(a,b,c){var t,s,r
if(Array.isArray(b))t=c==null||c.a===0
else t=!1
if(t){s=b.length
if(s===0){if(!!a.$0)return a.$0()}else if(s===1){if(!!a.$1)return a.$1(b[0])}else if(s===2){if(!!a.$2)return a.$2(b[0],b[1])}else if(s===3){if(!!a.$3)return a.$3(b[0],b[1],b[2])}else if(s===4){if(!!a.$4)return a.$4(b[0],b[1],b[2],b[3])}else if(s===5)if(!!a.$5)return a.$5(b[0],b[1],b[2],b[3],b[4])
r=a[""+"$"+s]
if(r!=null)return r.apply(a,b)}return A.dz(a,b,c)},
dz(a,b,c){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f
if(Array.isArray(b))t=b
else t=A.cl(b,u.A)
s=t.length
r=a.$R
if(s<r)return A.J(a,t,c)
q=a.$D
p=q==null
o=!p?q():null
n=J.D(a)
m=n.$C
if(typeof m=="string")m=n[m]
if(p){if(c!=null&&c.a!==0)return A.J(a,t,c)
if(s===r)return m.apply(a,t)
return A.J(a,t,c)}if(Array.isArray(o)){if(c!=null&&c.a!==0)return A.J(a,t,c)
l=r+o.length
if(s>l)return A.J(a,t,null)
if(s<l){k=o.slice(s-r)
if(t===b)t=A.cl(t,u.A)
B.c.aj(t,k)}return m.apply(a,t)}else{if(s>r)return A.J(a,t,c)
if(t===b)t=A.cl(t,u.A)
j=Object.keys(o)
if(c==null)for(p=j.length,i=0;i<j.length;j.length===p||(0,A.u)(j),++i){h=o[j[i]]
if(B.r===h)return A.J(a,t,c)
B.c.V(t,h)}else{for(p=j.length,g=0,i=0;i<j.length;j.length===p||(0,A.u)(j),++i){f=j[i]
if(c.aU(f)){++g
B.c.V(t,c.az(0,f))}else{h=o[f]
if(B.r===h)return A.J(a,t,c)
B.c.V(t,h)}}if(g!==c.a)return A.J(a,t,c)}return m.apply(a,t)}},
i(a){return A.r(a,new Error())},
r(a,b){var t
if(a==null)a=new A.bY()
b.dartException=a
t=A.eZ
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:t})
b.name=""}else b.toString=t
return b},
eZ(){return J.a9(this.dartException)},
ch(a,b){throw A.r(a,b==null?new Error():b)},
bt(a,b,c){var t
if(b==null)b=0
if(c==null)c=0
t=Error()
A.ch(A.eh(a,b,c),t)},
eh(a,b,c){var t,s,r,q,p,o,n,m,l
if(typeof b=="string")t=b
else{s="[]=;add;removeWhere;retainWhere;removeRange;setRange;setInt8;setInt16;setInt32;setUint8;setUint16;setUint32;setFloat32;setFloat64".split(";")
r=s.length
q=b
if(q>r){c=q/r|0
q%=r}t=s[q]}p=typeof c=="string"?c:"modify;remove from;add to".split(";")[c]
o=u.j.b(a)?"list":"ByteData"
n=a.$flags|0
m="a "
if((n&4)!==0)l="constant "
else if((n&2)!==0){l="unmodifiable "
m="an "}else l=(n&1)!==0?"fixed-length ":""
return new A.bn("'"+t+"': Cannot "+p+" "+m+l+o)},
u(a){throw A.i(A.E(a))},
eX(a){if(a==null)return J.bu(a)
if(typeof a=="object")return A.bj(a)
return J.bu(a)},
dq(a1){var t,s,r,q,p,o,n,m,l,k,j=a1.co,i=a1.iS,h=a1.iI,g=a1.nDA,f=a1.aI,e=a1.fs,d=a1.cs,c=e[0],b=d[0],a=j[c],a0=a1.fT
a0.toString
t=i?Object.create(new A.bV().constructor.prototype):Object.create(new A.ab(null,null).constructor.prototype)
t.$initialize=t.constructor
s=i?function static_tear_off(){this.$initialize()}:function tear_off(a2,a3){this.$initialize(a2,a3)}
t.constructor=s
s.prototype=t
t.$_name=c
t.$_target=a
r=!i
if(r)q=A.cF(c,a,h,g)
else{t.$static_name=c
q=a}t.$S=A.dl(a0,i,h)
t[b]=q
for(p=q,o=1;o<e.length;++o){n=e[o]
if(typeof n=="string"){m=j[n]
l=n
n=m}else l=""
k=d[o]
if(k!=null){if(r)n=A.cF(l,n,h,g)
t[k]=n}if(o===f)p=n}t.$C=p
t.$R=a1.rC
t.$D=a1.dV
return s},
dl(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.i("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.dj)}throw A.i("Error in functionType of tearoff")},
dm(a,b,c,d){var t=A.cE
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,t)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,t)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,t)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,t)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,t)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,t)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,t)}},
cF(a,b,c,d){if(c)return A.dp(a,b,d)
return A.dm(b.length,d,a,b)},
dn(a,b,c,d){var t=A.cE,s=A.dk
switch(b?-1:a){case 0:throw A.i(new A.bU("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,s,t)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,s,t)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,s,t)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,s,t)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,s,t)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,s,t)
default:return function(e,f,g){return function(){var r=[g(this)]
Array.prototype.push.apply(r,arguments)
return e.apply(f(this),r)}}(d,s,t)}},
dp(a,b,c){var t,s
if($.cC==null)$.cC=A.cB("interceptor")
if($.cD==null)$.cD=A.cB("receiver")
t=b.length
s=A.dn(t,c,a,b)
return s},
ct(a){return A.dq(a)},
dj(a,b){return A.c6(v.typeUniverse,A.aN(a.a),b)},
cE(a){return a.a},
dk(a){return a.b},
cB(a){var t,s,r,q=new A.ab("receiver","interceptor"),p=Object.getOwnPropertyNames(q)
p.$flags=1
t=p
for(p=t.length,s=0;s<p;++s){r=t[s]
if(q[r]===a)return r}throw A.i(A.aa("Field name "+a+" not found."))},
eM(a){return v.getIsolateTag(a)},
eU(a){var t,s,r,q,p,o=$.da.$1(a),n=$.c8[o]
if(n!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}t=$.cd[o]
if(t!=null)return t
s=v.interceptorsByTag[o]
if(s==null){r=$.d5.$2(a,o)
if(r!=null){n=$.c8[r]
if(n!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}t=$.cd[r]
if(t!=null)return t
s=v.interceptorsByTag[r]
o=r}}if(s==null)return null
t=s.prototype
q=o[0]
if(q==="!"){n=A.cg(t)
$.c8[o]=n
Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}if(q==="~"){$.cd[o]=t
return t}if(q==="-"){p=A.cg(t)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:p,enumerable:false,writable:true,configurable:true})
return p.i}if(q==="+")return A.dc(a,t)
if(q==="*")throw A.i(A.cL(o))
if(v.leafTags[o]===true){p=A.cg(t)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:p,enumerable:false,writable:true,configurable:true})
return p.i}else return A.dc(a,t)},
dc(a,b){var t=Object.getPrototypeOf(a)
Object.defineProperty(t,v.dispatchPropertyName,{value:J.cx(b,t,null,null),enumerable:false,writable:true,configurable:true})
return b},
cg(a){return J.cx(a,!1,null,!!a.$iv)},
eW(a,b,c){var t=b.prototype
if(v.leafTags[a]===true)return A.cg(t)
else return J.cx(t,c,null,null)},
eQ(){if(!0===$.cv)return
$.cv=!0
A.eR()},
eR(){var t,s,r,q,p,o,n,m
$.c8=Object.create(null)
$.cd=Object.create(null)
A.eP()
t=v.interceptorsByTag
s=Object.getOwnPropertyNames(t)
if(typeof window!="undefined"){window
r=function(){}
for(q=0;q<s.length;++q){p=s[q]
o=$.dd.$1(p)
if(o!=null){n=A.eW(p,t[p],o)
if(n!=null){Object.defineProperty(o,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
r.prototype=o}}}}for(q=0;q<s.length;++q){p=s[q]
if(/^[A-Za-z_]/.test(p)){m=t[p]
t["!"+p]=m
t["~"+p]=m
t["-"+p]=m
t["+"+p]=m
t["*"+p]=m}}},
eP(){var t,s,r,q,p,o,n=B.B()
n=A.a5(B.C,A.a5(B.D,A.a5(B.q,A.a5(B.q,A.a5(B.E,A.a5(B.F,A.a5(B.G(B.p),n)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){t=dartNativeDispatchHooksTransformer
if(typeof t=="function")t=[t]
if(Array.isArray(t))for(s=0;s<t.length;++s){r=t[s]
if(typeof r=="function")n=r(n)||n}}q=n.getTag
p=n.getUnknownTag
o=n.prototypeForTag
$.da=new A.ca(q)
$.d5=new A.cb(p)
$.dd=new A.cc(o)},
a5(a,b){return a(b)||b},
eI(a,b){var t=b.length,s=v.rttc[""+t+";"+a]
if(s==null)return null
if(t===0)return s
if(t===s.length)return s.apply(null,b)
return s(b)},
aW:function aW(a,b){this.a=a
this.$ti=b},
aV:function aV(){},
aX:function aX(a,b,c){this.a=a
this.b=b
this.$ti=c},
bE:function bE(a,b,c,d,e){var _=this
_.a=a
_.c=b
_.d=c
_.e=d
_.f=e},
bR:function bR(a,b,c){this.a=a
this.b=b
this.c=c},
aw:function aw(){},
Q:function Q(){},
bz:function bz(){},
bA:function bA(){},
bX:function bX(){},
bV:function bV(){},
ab:function ab(a,b){this.a=a
this.b=b},
bU:function bU(a){this.a=a},
c3:function c3(){},
am:function am(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
bJ:function bJ(a,b){this.a=a
this.b=b
this.c=null},
ca:function ca(a){this.a=a},
cb:function cb(a){this.a=a},
cc:function cc(a){this.a=a},
a0:function a0(){},
at:function at(){},
b9:function b9(){},
a1:function a1(){},
ar:function ar(){},
as:function as(){},
ba:function ba(){},
bb:function bb(){},
bc:function bc(){},
bd:function bd(){},
be:function be(){},
bf:function bf(){},
bg:function bg(){},
au:function au(){},
bh:function bh(){},
aB:function aB(){},
aC:function aC(){},
aD:function aD(){},
aE:function aE(){},
cm(a,b){var t=b.c
return t==null?b.c=A.aH(a,"cG",[b.x]):t},
cJ(a){var t=a.w
if(t===6||t===7)return A.cJ(a.x)
return t===11||t===12},
dE(a){return a.as},
c9(a){return A.c5(v.typeUniverse,a,!1)},
T(a0,a1,a2,a3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=a1.w
switch(a){case 5:case 1:case 2:case 3:case 4:return a1
case 6:t=a1.x
s=A.T(a0,t,a2,a3)
if(s===t)return a1
return A.cV(a0,s,!0)
case 7:t=a1.x
s=A.T(a0,t,a2,a3)
if(s===t)return a1
return A.cU(a0,s,!0)
case 8:r=a1.y
q=A.a4(a0,r,a2,a3)
if(q===r)return a1
return A.aH(a0,a1.x,q)
case 9:p=a1.x
o=A.T(a0,p,a2,a3)
n=a1.y
m=A.a4(a0,n,a2,a3)
if(o===p&&m===n)return a1
return A.co(a0,o,m)
case 10:l=a1.x
k=a1.y
j=A.a4(a0,k,a2,a3)
if(j===k)return a1
return A.cW(a0,l,j)
case 11:i=a1.x
h=A.T(a0,i,a2,a3)
g=a1.y
f=A.eF(a0,g,a2,a3)
if(h===i&&f===g)return a1
return A.cT(a0,h,f)
case 12:e=a1.y
a3+=e.length
d=A.a4(a0,e,a2,a3)
p=a1.x
o=A.T(a0,p,a2,a3)
if(d===e&&o===p)return a1
return A.cp(a0,o,d,!0)
case 13:c=a1.x
if(c<a3)return a1
b=a2[c-a3]
if(b==null)return a1
return b
default:throw A.i(A.aS("Attempted to substitute unexpected RTI kind "+a))}},
a4(a,b,c,d){var t,s,r,q,p=b.length,o=A.c7(p)
for(t=!1,s=0;s<p;++s){r=b[s]
q=A.T(a,r,c,d)
if(q!==r)t=!0
o[s]=q}return t?o:b},
eG(a,b,c,d){var t,s,r,q,p,o,n=b.length,m=A.c7(n)
for(t=!1,s=0;s<n;s+=3){r=b[s]
q=b[s+1]
p=b[s+2]
o=A.T(a,p,c,d)
if(o!==p)t=!0
m.splice(s,3,r,q,o)}return t?m:b},
eF(a,b,c,d){var t,s=b.a,r=A.a4(a,s,c,d),q=b.b,p=A.a4(a,q,c,d),o=b.c,n=A.eG(a,o,c,d)
if(r===s&&p===q&&n===o)return b
t=new A.bo()
t.a=r
t.b=p
t.c=n
return t},
b(a,b){a[v.arrayRti]=b
return a},
d6(a){var t=a.$S
if(t!=null){if(typeof t=="number")return A.eO(t)
return a.$S()}return null},
eS(a,b){var t
if(A.cJ(b))if(a instanceof A.Q){t=A.d6(a)
if(t!=null)return t}return A.aN(a)},
aN(a){if(a instanceof A.p)return A.aM(a)
if(Array.isArray(a))return A.aK(a)
return A.cr(J.D(a))},
aK(a){var t=a[v.arrayRti],s=u.b
if(t==null)return s
if(t.constructor!==s.constructor)return s
return t},
aM(a){var t=a.$ti
return t!=null?t:A.cr(a)},
cr(a){var t=a.constructor,s=t.$ccache
if(s!=null)return s
return A.eo(a,t)},
eo(a,b){var t=a instanceof A.Q?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,s=A.dY(v.typeUniverse,t.name)
b.$ccache=s
return s},
eO(a){var t,s=v.types,r=s[a]
if(typeof r=="string"){t=A.c5(v.typeUniverse,r,!1)
s[a]=t
return t}return r},
eN(a){return A.V(A.aM(a))},
eE(a){var t=a instanceof A.Q?A.d6(a):null
if(t!=null)return t
if(u.R.b(a))return J.dh(a).a
if(Array.isArray(a))return A.aK(a)
return A.aN(a)},
V(a){var t=a.r
return t==null?a.r=new A.c4(a):t},
B(a){return A.V(A.c5(v.typeUniverse,a,!1))},
en(a){var t=this
t.b=A.eD(t)
return t.b(a)},
eD(a){var t,s,r,q
if(a===u.K)return A.ev
if(A.W(a))return A.ez
t=a.w
if(t===6)return A.el
if(t===1)return A.d3
if(t===7)return A.ep
s=A.eC(a)
if(s!=null)return s
if(t===8){r=a.x
if(a.y.every(A.W)){a.f="$i"+r
if(r==="j")return A.et
if(a===u.m)return A.es
return A.ey}}else if(t===10){q=A.eI(a.x,a.y)
return q==null?A.d3:q}return A.ej},
eC(a){if(a.w===8){if(a===u.S)return A.eq
if(a===u.i||a===u.o)return A.eu
if(a===u.N)return A.ex
if(a===u.y)return A.cs}return null},
em(a){var t=this,s=A.ei
if(A.W(t))s=A.eb
else if(t===u.K)s=A.e8
else if(A.a7(t)){s=A.ek
if(t===u.w)s=A.e4
else if(t===u.v)s=A.ea
else if(t===u.f)s=A.e0
else if(t===u.x)s=A.e7
else if(t===u.I)s=A.e2
else if(t===u.E)s=A.e5}else if(t===u.S)s=A.e3
else if(t===u.N)s=A.e9
else if(t===u.y)s=A.e_
else if(t===u.o)s=A.e6
else if(t===u.i)s=A.e1
else if(t===u.m)s=A.aL
t.a=s
return t.a(a)},
ej(a){var t=this
if(a==null)return A.a7(t)
return A.eT(v.typeUniverse,A.eS(a,t),t)},
el(a){if(a==null)return!0
return this.x.b(a)},
ey(a){var t,s=this
if(a==null)return A.a7(s)
t=s.f
if(a instanceof A.p)return!!a[t]
return!!J.D(a)[t]},
et(a){var t,s=this
if(a==null)return A.a7(s)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
t=s.f
if(a instanceof A.p)return!!a[t]
return!!J.D(a)[t]},
es(a){var t=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.p)return!!a[t.f]
return!0}if(typeof a=="function")return!0
return!1},
d2(a){if(typeof a=="object"){if(a instanceof A.p)return u.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
ei(a){var t=this
if(a==null){if(A.a7(t))return a}else if(t.b(a))return a
throw A.r(A.cZ(a,t),new Error())},
ek(a){var t=this
if(a==null||t.b(a))return a
throw A.r(A.cZ(a,t),new Error())},
cZ(a,b){return new A.bp("TypeError: "+A.cN(a,A.w(b,null)))},
cN(a,b){return A.X(a)+": type '"+A.w(A.eE(a),null)+"' is not a subtype of type '"+b+"'"},
x(a,b){return new A.bp("TypeError: "+A.cN(a,b))},
ep(a){var t=this
return t.x.b(a)||A.cm(v.typeUniverse,t).b(a)},
ev(a){return a!=null},
e8(a){if(a!=null)return a
throw A.r(A.x(a,"Object"),new Error())},
ez(a){return!0},
eb(a){return a},
d3(a){return!1},
cs(a){return!0===a||!1===a},
e_(a){if(!0===a)return!0
if(!1===a)return!1
throw A.r(A.x(a,"bool"),new Error())},
e0(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.r(A.x(a,"bool?"),new Error())},
e1(a){if(typeof a=="number")return a
throw A.r(A.x(a,"double"),new Error())},
e2(a){if(typeof a=="number")return a
if(a==null)return a
throw A.r(A.x(a,"double?"),new Error())},
eq(a){return typeof a=="number"&&Math.floor(a)===a},
e3(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.r(A.x(a,"int"),new Error())},
e4(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.r(A.x(a,"int?"),new Error())},
eu(a){return typeof a=="number"},
e6(a){if(typeof a=="number")return a
throw A.r(A.x(a,"num"),new Error())},
e7(a){if(typeof a=="number")return a
if(a==null)return a
throw A.r(A.x(a,"num?"),new Error())},
ex(a){return typeof a=="string"},
e9(a){if(typeof a=="string")return a
throw A.r(A.x(a,"String"),new Error())},
ea(a){if(typeof a=="string")return a
if(a==null)return a
throw A.r(A.x(a,"String?"),new Error())},
aL(a){if(A.d2(a))return a
throw A.r(A.x(a,"JSObject"),new Error())},
e5(a){if(a==null)return a
if(A.d2(a))return a
throw A.r(A.x(a,"JSObject?"),new Error())},
d4(a,b){var t,s,r
for(t="",s="",r=0;r<a.length;++r,s=", ")t+=s+A.w(a[r],b)
return t},
eB(a,b){var t,s,r,q,p,o,n=a.x,m=a.y
if(""===n)return"("+A.d4(m,b)+")"
t=m.length
s=n.split(",")
r=s.length-t
for(q="(",p="",o=0;o<t;++o,p=", "){q+=p
if(r===0)q+="{"
q+=A.w(m[o],b)
if(r>=0)q+=" "+s[r];++r}return q+"})"},
d_(a0,a1,a2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=", ",a=null
if(a2!=null){t=a2.length
if(a1==null)a1=A.b([],u.s)
else a=a1.length
s=a1.length
for(r=t;r>0;--r)a1.push("T"+(s+r))
for(q=u.X,p="<",o="",r=0;r<t;++r,o=b){p=p+o+a1[a1.length-1-r]
n=a2[r]
m=n.w
if(!(m===2||m===3||m===4||m===5||n===q))p+=" extends "+A.w(n,a1)}p+=">"}else p=""
q=a0.x
l=a0.y
k=l.a
j=k.length
i=l.b
h=i.length
g=l.c
f=g.length
e=A.w(q,a1)
for(d="",c="",r=0;r<j;++r,c=b)d+=c+A.w(k[r],a1)
if(h>0){d+=c+"["
for(c="",r=0;r<h;++r,c=b)d+=c+A.w(i[r],a1)
d+="]"}if(f>0){d+=c+"{"
for(c="",r=0;r<f;r+=3,c=b){d+=c
if(g[r+1])d+="required "
d+=A.w(g[r+2],a1)+" "+g[r]}d+="}"}if(a!=null){a1.toString
a1.length=a}return p+"("+d+") => "+e},
w(a,b){var t,s,r,q,p,o,n=a.w
if(n===5)return"erased"
if(n===2)return"dynamic"
if(n===3)return"void"
if(n===1)return"Never"
if(n===4)return"any"
if(n===6){t=a.x
s=A.w(t,b)
r=t.w
return(r===11||r===12?"("+s+")":s)+"?"}if(n===7)return"FutureOr<"+A.w(a.x,b)+">"
if(n===8){q=A.eH(a.x)
p=a.y
return p.length>0?q+("<"+A.d4(p,b)+">"):q}if(n===10)return A.eB(a,b)
if(n===11)return A.d_(a,b,null)
if(n===12)return A.d_(a.x,b,a.y)
if(n===13){o=a.x
return b[b.length-1-o]}return"?"},
eH(a){var t=v.mangledGlobalNames[a]
if(t!=null)return t
return"minified:"+a},
dZ(a,b){var t=a.tR[b]
while(typeof t=="string")t=a.tR[t]
return t},
dY(a,b){var t,s,r,q,p,o=a.eT,n=o[b]
if(n==null)return A.c5(a,b,!1)
else if(typeof n=="number"){t=n
s=A.aI(a,5,"#")
r=A.c7(t)
for(q=0;q<t;++q)r[q]=s
p=A.aH(a,b,r)
o[b]=p
return p}else return n},
dW(a,b){return A.cX(a.tR,b)},
dV(a,b){return A.cX(a.eT,b)},
c5(a,b,c){var t,s=a.eC,r=s.get(b)
if(r!=null)return r
t=A.cR(A.cP(a,null,b,!1))
s.set(b,t)
return t},
c6(a,b,c){var t,s,r=b.z
if(r==null)r=b.z=new Map()
t=r.get(c)
if(t!=null)return t
s=A.cR(A.cP(a,b,c,!0))
r.set(c,s)
return s},
dX(a,b,c){var t,s,r,q=b.Q
if(q==null)q=b.Q=new Map()
t=c.as
s=q.get(t)
if(s!=null)return s
r=A.co(a,b,c.w===9?c.y:[c])
q.set(t,r)
return r},
L(a,b){b.a=A.em
b.b=A.en
return b},
aI(a,b,c){var t,s,r=a.eC.get(c)
if(r!=null)return r
t=new A.z(null,null)
t.w=b
t.as=c
s=A.L(a,t)
a.eC.set(c,s)
return s},
cV(a,b,c){var t,s=b.as+"?",r=a.eC.get(s)
if(r!=null)return r
t=A.dT(a,b,s,c)
a.eC.set(s,t)
return t},
dT(a,b,c,d){var t,s,r
if(d){t=b.w
s=!0
if(!A.W(b))if(!(b===u.P||b===u.T))if(t!==6)s=t===7&&A.a7(b.x)
if(s)return b
else if(t===1)return u.P}r=new A.z(null,null)
r.w=6
r.x=b
r.as=c
return A.L(a,r)},
cU(a,b,c){var t,s=b.as+"/",r=a.eC.get(s)
if(r!=null)return r
t=A.dR(a,b,s,c)
a.eC.set(s,t)
return t},
dR(a,b,c,d){var t,s
if(d){t=b.w
if(A.W(b)||b===u.K)return b
else if(t===1)return A.aH(a,"cG",[b])
else if(b===u.P||b===u.T)return u.O}s=new A.z(null,null)
s.w=7
s.x=b
s.as=c
return A.L(a,s)},
dU(a,b){var t,s,r=""+b+"^",q=a.eC.get(r)
if(q!=null)return q
t=new A.z(null,null)
t.w=13
t.x=b
t.as=r
s=A.L(a,t)
a.eC.set(r,s)
return s},
aG(a){var t,s,r,q=a.length
for(t="",s="",r=0;r<q;++r,s=",")t+=s+a[r].as
return t},
dQ(a){var t,s,r,q,p,o=a.length
for(t="",s="",r=0;r<o;r+=3,s=","){q=a[r]
p=a[r+1]?"!":":"
t+=s+q+p+a[r+2].as}return t},
aH(a,b,c){var t,s,r,q=b
if(c.length>0)q+="<"+A.aG(c)+">"
t=a.eC.get(q)
if(t!=null)return t
s=new A.z(null,null)
s.w=8
s.x=b
s.y=c
if(c.length>0)s.c=c[0]
s.as=q
r=A.L(a,s)
a.eC.set(q,r)
return r},
co(a,b,c){var t,s,r,q,p,o
if(b.w===9){t=b.x
s=b.y.concat(c)}else{s=c
t=b}r=t.as+(";<"+A.aG(s)+">")
q=a.eC.get(r)
if(q!=null)return q
p=new A.z(null,null)
p.w=9
p.x=t
p.y=s
p.as=r
o=A.L(a,p)
a.eC.set(r,o)
return o},
cW(a,b,c){var t,s,r="+"+(b+"("+A.aG(c)+")"),q=a.eC.get(r)
if(q!=null)return q
t=new A.z(null,null)
t.w=10
t.x=b
t.y=c
t.as=r
s=A.L(a,t)
a.eC.set(r,s)
return s},
cT(a,b,c){var t,s,r,q,p,o=b.as,n=c.a,m=n.length,l=c.b,k=l.length,j=c.c,i=j.length,h="("+A.aG(n)
if(k>0){t=m>0?",":""
h+=t+"["+A.aG(l)+"]"}if(i>0){t=m>0?",":""
h+=t+"{"+A.dQ(j)+"}"}s=o+(h+")")
r=a.eC.get(s)
if(r!=null)return r
q=new A.z(null,null)
q.w=11
q.x=b
q.y=c
q.as=s
p=A.L(a,q)
a.eC.set(s,p)
return p},
cp(a,b,c,d){var t,s=b.as+("<"+A.aG(c)+">"),r=a.eC.get(s)
if(r!=null)return r
t=A.dS(a,b,c,s,d)
a.eC.set(s,t)
return t},
dS(a,b,c,d,e){var t,s,r,q,p,o,n,m
if(e){t=c.length
s=A.c7(t)
for(r=0,q=0;q<t;++q){p=c[q]
if(p.w===1){s[q]=p;++r}}if(r>0){o=A.T(a,b,s,0)
n=A.a4(a,c,s,0)
return A.cp(a,o,n,c!==n)}}m=new A.z(null,null)
m.w=12
m.x=b
m.y=c
m.as=d
return A.L(a,m)},
cP(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
cR(a){var t,s,r,q,p,o,n,m=a.r,l=a.s
for(t=m.length,s=0;s<t;){r=m.charCodeAt(s)
if(r>=48&&r<=57)s=A.dL(s+1,r,m,l)
else if((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124)s=A.cQ(a,s,m,l,!1)
else if(r===46)s=A.cQ(a,s,m,l,!0)
else{++s
switch(r){case 44:break
case 58:l.push(!1)
break
case 33:l.push(!0)
break
case 59:l.push(A.S(a.u,a.e,l.pop()))
break
case 94:l.push(A.dU(a.u,l.pop()))
break
case 35:l.push(A.aI(a.u,5,"#"))
break
case 64:l.push(A.aI(a.u,2,"@"))
break
case 126:l.push(A.aI(a.u,3,"~"))
break
case 60:l.push(a.p)
a.p=l.length
break
case 62:A.dN(a,l)
break
case 38:A.dM(a,l)
break
case 63:q=a.u
l.push(A.cV(q,A.S(q,a.e,l.pop()),a.n))
break
case 47:q=a.u
l.push(A.cU(q,A.S(q,a.e,l.pop()),a.n))
break
case 40:l.push(-3)
l.push(a.p)
a.p=l.length
break
case 41:A.dK(a,l)
break
case 91:l.push(a.p)
a.p=l.length
break
case 93:p=l.splice(a.p)
A.cS(a.u,a.e,p)
a.p=l.pop()
l.push(p)
l.push(-1)
break
case 123:l.push(a.p)
a.p=l.length
break
case 125:p=l.splice(a.p)
A.dP(a.u,a.e,p)
a.p=l.pop()
l.push(p)
l.push(-2)
break
case 43:o=m.indexOf("(",s)
l.push(m.substring(s,o))
l.push(-4)
l.push(a.p)
a.p=l.length
s=o+1
break
default:throw"Bad character "+r}}}n=l.pop()
return A.S(a.u,a.e,n)},
dL(a,b,c,d){var t,s,r=b-48
for(t=c.length;a<t;++a){s=c.charCodeAt(a)
if(!(s>=48&&s<=57))break
r=r*10+(s-48)}d.push(r)
return a},
cQ(a,b,c,d,e){var t,s,r,q,p,o,n=b+1
for(t=c.length;n<t;++n){s=c.charCodeAt(n)
if(s===46){if(e)break
e=!0}else{if(!((((s|32)>>>0)-97&65535)<26||s===95||s===36||s===124))r=s>=48&&s<=57
else r=!0
if(!r)break}}q=c.substring(b,n)
if(e){t=a.u
p=a.e
if(p.w===9)p=p.x
o=A.dZ(t,p.x)[q]
if(o==null)A.ch('No "'+q+'" in "'+A.dE(p)+'"')
d.push(A.c6(t,p,o))}else d.push(q)
return n},
dN(a,b){var t,s=a.u,r=A.cO(a,b),q=b.pop()
if(typeof q=="string")b.push(A.aH(s,q,r))
else{t=A.S(s,a.e,q)
switch(t.w){case 11:b.push(A.cp(s,t,r,a.n))
break
default:b.push(A.co(s,t,r))
break}}},
dK(a,b){var t,s,r,q=a.u,p=b.pop(),o=null,n=null
if(typeof p=="number")switch(p){case-1:o=b.pop()
break
case-2:n=b.pop()
break
default:b.push(p)
break}else b.push(p)
t=A.cO(a,b)
p=b.pop()
switch(p){case-3:p=b.pop()
if(o==null)o=q.sEA
if(n==null)n=q.sEA
s=A.S(q,a.e,p)
r=new A.bo()
r.a=t
r.b=o
r.c=n
b.push(A.cT(q,s,r))
return
case-4:b.push(A.cW(q,b.pop(),t))
return
default:throw A.i(A.aS("Unexpected state under `()`: "+A.e(p)))}},
dM(a,b){var t=b.pop()
if(0===t){b.push(A.aI(a.u,1,"0&"))
return}if(1===t){b.push(A.aI(a.u,4,"1&"))
return}throw A.i(A.aS("Unexpected extended operation "+A.e(t)))},
cO(a,b){var t=b.splice(a.p)
A.cS(a.u,a.e,t)
a.p=b.pop()
return t},
S(a,b,c){if(typeof c=="string")return A.aH(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.dO(a,b,c)}else return c},
cS(a,b,c){var t,s=c.length
for(t=0;t<s;++t)c[t]=A.S(a,b,c[t])},
dP(a,b,c){var t,s=c.length
for(t=2;t<s;t+=3)c[t]=A.S(a,b,c[t])},
dO(a,b,c){var t,s,r=b.w
if(r===9){if(c===0)return b.x
t=b.y
s=t.length
if(c<=s)return t[c-1]
c-=s
b=b.x
r=b.w}else if(c===0)return b
if(r!==8)throw A.i(A.aS("Indexed base must be an interface type"))
t=b.y
if(c<=t.length)return t[c-1]
throw A.i(A.aS("Bad index "+c+" for "+b.h(0)))},
eT(a,b,c){var t,s=b.d
if(s==null)s=b.d=new Map()
t=s.get(c)
if(t==null){t=A.o(a,b,null,c,null)
s.set(c,t)}return t},
o(a,b,c,d,e){var t,s,r,q,p,o,n,m,l,k,j
if(b===d)return!0
if(A.W(d))return!0
t=b.w
if(t===4)return!0
if(A.W(b))return!1
if(b.w===1)return!0
s=t===13
if(s)if(A.o(a,c[b.x],c,d,e))return!0
r=d.w
q=u.P
if(b===q||b===u.T){if(r===7)return A.o(a,b,c,d.x,e)
return d===q||d===u.T||r===6}if(d===u.K){if(t===7)return A.o(a,b.x,c,d,e)
return t!==6}if(t===7){if(!A.o(a,b.x,c,d,e))return!1
return A.o(a,A.cm(a,b),c,d,e)}if(t===6)return A.o(a,q,c,d,e)&&A.o(a,b.x,c,d,e)
if(r===7){if(A.o(a,b,c,d.x,e))return!0
return A.o(a,b,c,A.cm(a,d),e)}if(r===6)return A.o(a,b,c,q,e)||A.o(a,b,c,d.x,e)
if(s)return!1
q=t!==11
if((!q||t===12)&&d===u.Y)return!0
p=t===10
if(p&&d===u.L)return!0
if(r===12){if(b===u.g)return!0
if(t!==12)return!1
o=b.y
n=d.y
m=o.length
if(m!==n.length)return!1
c=c==null?o:o.concat(c)
e=e==null?n:n.concat(e)
for(l=0;l<m;++l){k=o[l]
j=n[l]
if(!A.o(a,k,c,j,e)||!A.o(a,j,e,k,c))return!1}return A.d1(a,b.x,c,d.x,e)}if(r===11){if(b===u.g)return!0
if(q)return!1
return A.d1(a,b,c,d,e)}if(t===8){if(r!==8)return!1
return A.er(a,b,c,d,e)}if(p&&r===10)return A.ew(a,b,c,d,e)
return!1},
d1(a2,a3,a4,a5,a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1
if(!A.o(a2,a3.x,a4,a5.x,a6))return!1
t=a3.y
s=a5.y
r=t.a
q=s.a
p=r.length
o=q.length
if(p>o)return!1
n=o-p
m=t.b
l=s.b
k=m.length
j=l.length
if(p+k<o+j)return!1
for(i=0;i<p;++i){h=r[i]
if(!A.o(a2,q[i],a6,h,a4))return!1}for(i=0;i<n;++i){h=m[i]
if(!A.o(a2,q[p+i],a6,h,a4))return!1}for(i=0;i<j;++i){h=m[n+i]
if(!A.o(a2,l[i],a6,h,a4))return!1}g=t.c
f=s.c
e=g.length
d=f.length
for(c=0,b=0;b<d;b+=3){a=f[b]
for(;;){if(c>=e)return!1
a0=g[c]
c+=3
if(a<a0)return!1
a1=g[c-2]
if(a0<a){if(a1)return!1
continue}h=f[b+1]
if(a1&&!h)return!1
h=g[c-1]
if(!A.o(a2,f[b+2],a6,h,a4))return!1
break}}while(c<e){if(g[c+1])return!1
c+=3}return!0},
er(a,b,c,d,e){var t,s,r,q,p,o=b.x,n=d.x
while(o!==n){t=a.tR[o]
if(t==null)return!1
if(typeof t=="string"){o=t
continue}s=t[n]
if(s==null)return!1
r=s.length
q=r>0?new Array(r):v.typeUniverse.sEA
for(p=0;p<r;++p)q[p]=A.c6(a,b,s[p])
return A.cY(a,q,null,c,d.y,e)}return A.cY(a,b.y,null,c,d.y,e)},
cY(a,b,c,d,e,f){var t,s=b.length
for(t=0;t<s;++t)if(!A.o(a,b[t],d,e[t],f))return!1
return!0},
ew(a,b,c,d,e){var t,s=b.y,r=d.y,q=s.length
if(q!==r.length)return!1
if(b.x!==d.x)return!1
for(t=0;t<q;++t)if(!A.o(a,s[t],c,r[t],e))return!1
return!0},
a7(a){var t=a.w,s=!0
if(!(a===u.P||a===u.T))if(!A.W(a))if(t!==6)s=t===7&&A.a7(a.x)
return s},
W(a){var t=a.w
return t===2||t===3||t===4||t===5||a===u.X},
cX(a,b){var t,s,r=Object.keys(b),q=r.length
for(t=0;t<q;++t){s=r[t]
a[s]=b[s]}},
c7(a){return a>0?new Array(a):v.typeUniverse.sEA},
z:function z(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
bo:function bo(){this.c=this.b=this.a=null},
c4:function c4(a){this.a=a},
c0:function c0(){},
bp:function bp(a){this.a=a},
dy(a){return new A.aA(a.u("aA<0>"))},
cn(){var t=Object.create(null)
t["<non-identifier-key>"]=t
delete t["<non-identifier-key>"]
return t},
dJ(a,b,c){var t=new A.a3(a,b,c.u("a3<0>"))
t.c=a.e
return t},
bK(a){var t,s
if(A.cw(a))return"{...}"
t=new A.ay("")
try{s={}
$.U.push(a)
t.a+="{"
s.a=!0
a.P(0,new A.bL(s,t))
t.a+="}"}finally{$.U.pop()}s=t.a
return s.charCodeAt(0)==0?s:s},
aA:function aA(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
c2:function c2(a){this.a=a
this.b=null},
a3:function a3(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
l:function l(){},
b4:function b4(){},
bL:function bL(a,b){this.a=a
this.b=b},
bq:function bq(){},
b5:function b5(){},
bm:function bm(){},
ax:function ax(){},
aF:function aF(){},
aJ:function aJ(){},
cl(a,b){var t,s
if(Array.isArray(a))return A.b(a.slice(0),b.u("h<0>"))
t=A.b([],b.u("h<0>"))
for(s=J.cA(a);s.n();)t.push(s.gv())
return t},
cK(a,b,c){var t=J.cA(b)
if(!t.n())return a
if(c.length===0){do a+=A.e(t.gv())
while(t.n())}else{a+=A.e(t.gv())
while(t.n())a=a+c+A.e(t.gv())}return a},
cH(a,b){return new A.bN(a,b.gba(),b.gbi(),b.gbe())},
X(a){if(typeof a=="number"||A.cs(a)||a==null)return J.a9(a)
if(typeof a=="string")return JSON.stringify(a)
return A.dB(a)},
aS(a){return new A.bx(a)},
aa(a){return new A.aQ(!1,null,null,a)},
dC(a,b,c,d,e){return new A.bS(b,c,!0,a,d,"Invalid value")},
dD(a,b){if(a<0)throw A.i(A.dC(a,0,null,b,null))
return a},
dt(a,b,c,d){return new A.bD(b,!0,a,d,"Index out of range")},
cM(a){return new A.bn(a)},
cL(a){return new A.bZ(a)},
E(a){return new A.bB(a)},
dx(a,b,c){var t,s
if(A.cw(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}t=A.b([],u.s)
$.U.push(a)
try{A.eA(a,t)}finally{$.U.pop()}s=A.cK(b,t,", ")+c
return s.charCodeAt(0)==0?s:s},
cj(a,b,c){var t,s
if(A.cw(a))return b+"..."+c
t=new A.ay(b)
$.U.push(a)
try{s=t
s.a=A.cK(s.a,a,", ")}finally{$.U.pop()}t.a+=c
s=t.a
return s.charCodeAt(0)==0?s:s},
eA(a,b){var t,s,r,q,p,o,n,m=a.gJ(a),l=0,k=0
for(;;){if(!(l<80||k<3))break
if(!m.n())return
t=A.e(m.gv())
b.push(t)
l+=t.length+2;++k}if(!m.n()){if(k<=5)return
s=b.pop()
r=b.pop()}else{q=m.gv();++k
if(!m.n()){if(k<=4){b.push(A.e(q))
return}s=A.e(q)
r=b.pop()
l+=s.length+2}else{p=m.gv();++k
for(;m.n();q=p,p=o){o=m.gv();++k
if(k>100){for(;;){if(!(l>75&&k>3))break
l-=b.pop().length+2;--k}b.push("...")
return}}r=A.e(q)
s=A.e(p)
l+=s.length+r.length+4}}if(k>b.length+2){l+=5
n="..."}else n=null
for(;;){if(!(l>80&&b.length>3))break
l-=b.pop().length+2
if(n==null){l+=5
n="..."}}if(n!=null)b.push(n)
b.push(r)
b.push(s)},
bO:function bO(a,b){this.a=a
this.b=b},
c_:function c_(){},
bC:function bC(){},
bx:function bx(a){this.a=a},
bY:function bY(){},
aQ:function aQ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bS:function bS(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
bD:function bD(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
bN:function bN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bn:function bn(a){this.a=a},
bZ:function bZ(a){this.a=a},
bB:function bB(a){this.a=a},
Y:function Y(){},
av:function av(){},
p:function p(){},
ay:function ay(a){this.a=a},
n(a){var t,s=new v.G.Array(a.length)
for(t=0;t<a.length;++t)s[t]=a[t]
return s},
F:function F(a,b){this.a=a
this.b=b},
aY:function aY(a){this.a=a},
aT:function aT(){var _=this
_.a=50
_.b=0
_.c=60
_.d=0
_.e=4
_.f=0
_.r=!1},
aU:function aU(a,b,c,d){var _=this
_.fx=_.fr=50
_.fy=0
_.go=0.4
_.p2=_.p1=_.ok=_.k4=_.k3=_.k2=_.k1=_.id=0
_.p3=a
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=b
_.cy=c
_.db=d
_.dx=1
_.dy=0},
by:function by(){},
a8(a,b){return a-b*B.a.i(a/b)},
eK(a){var t
if(a<0)t=0
else t=a>1?1:a
return t*t*(3-2*t)},
bs(a){var t,s
if(a<0)t=0
else t=a>1?1:a
s=t-1
return 1+2.7*s*s*s+1.7*s*s},
m(a,b,c){var t,s,r,q
if(c<0)t=0
else t=c>1?1:c
s=a>>>16&255
r=a>>>8&255
q=a&255
return(B.a.i(s+((b>>>16&255)-s)*t)<<16|B.a.i(r+((b>>>8&255)-r)*t)<<8|B.a.i(q+((b&255)-q)*t))>>>0},
a6(a,b,c,d,e,f){var t=d*0.55,s=c-d*0.75,r=c+d*0.1,q=d*0.72,p=c+d*0.8
a.a.blob(A.n(A.b([b,c-d*1.75,b+t,s,b+d,r,b+q,p,b,c+d*1.06,b-q,p,b-d,r,b-t,s],u.n)),e,f)},
br(a,b,c,d,e){var t,s
A.a6(a,b,c,d*1.14,A.m(e,0,0.22),1)
A.a6(a,b,c,d,e,1)
t=d*0.34
s=a.a
A.a(s,"oval",[b-t,c-d*0.05,d*0.2,t,16777215,0.75])
A.a(s,"disc",[b+d*0.32,c+d*0.5,d*0.13,16777215,0.5])},
P(a,b,c,d,e,f,g){var t,s,r,q,p=A.b([],u.n)
for(t=d*0.48,s=0;s<10;++s){r=e+s*3.141592653589793/5
q=B.b.l(s,2)===0?d:t
p.push(b+Math.sin(r)*q)
p.push(c-Math.cos(r)*q)}a.a.poly(A.n(p),f,g)},
q(a,b,c,d,e,f,g){var t="disc",s=c-d*0.12,r=d*0.5,q=a.a
A.a(q,"box",[b-d,s,d*2,r,d*0.25,f,g])
A.a(q,t,[b-r,s,d*0.36,e,g])
A.a(q,t,[b+d*0.02,c-d*0.28,d*0.46,e,g])
A.a(q,t,[b+d*0.52,c-d*0.08,d*0.34,e,g])
A.a(q,"box",[b-d*0.96,c-d*0.18,d*1.92,d*0.44,d*0.22,e,g])},
d8(a,b,c){var t,s,r,q,p,o,n="disc",m=(3.2-c)/0.5
if(m<0)t=0
else t=m>1?1:m
if(t<=0)return
s=50+Math.sin(c*3.2)*20
m=a.a
A.a(m,"box",[26,b-2.4,48,4.8,2.4,16777215,t*0.4])
r=b-4
q=b+4
p=u.n
o=t*0.9
m.poly(A.n(A.b([22,b,28,r,28,q],p)),16777215,o)
m.poly(A.n(A.b([78,b,72,r,72,q],p)),16777215,o)
A.a(m,n,[s,b,5.4,2774726,t*0.25])
o=b-0.6
A.a(m,n,[s,o,4.8,16777215,t])
A.a(m,n,[s,o,2.4,9422079,t])},
N(a,b,c,d,e,f){var t,s,r,q,p,o,n,m="oval",l=A.a8(f,3.3)<0.12?0.15:1,k=d*0.34
if(e===2){t=d*0.13
s=d*0.075
r=a.a
A.a(r,"arc",[b-k,c,t,0.2,2.741592653589793,s,2761552,1])
A.a(r,"arc",[b+k,c,t,0.2,2.741592653589793,s,2761552,1])
t=r}else{q=e===1?0.17:0.14
t=b-k
s=d*q
r=s*1.25*l
p=a.a
A.a(p,m,[t,c,s,r,2761552,1])
o=b+k
A.a(p,m,[o,c,s,r,2761552,1])
if(l===1){s=d*0.05
r=c-d*0.07
n=d*0.055
A.a(p,"disc",[t+s,r,n,16777215,1])
A.a(p,"disc",[o+s,r,n,16777215,1])}t=p}if(e===1)A.a(t,m,[b,c+d*0.32,d*0.1,d*0.13,2761552,1])
else A.a(t,"arc",[b,c+d*0.14,d*0.17,0.25,2.641592653589793,d*0.075,2761552,1])
s=d*0.58
r=c+d*0.22
p=d*0.13
o=d*0.085
A.a(t,m,[b-s,r,p,o,16735882,0.45])
A.a(t,m,[b+s,r,p,o,16735882,0.45])},
y:function y(a,b){this.a=a
this.b=b},
ae:function ae(){var _=this
_.e=_.d=_.c=_.b=_.a=0
_.f=0.6
_.r=2
_.w=16777215
_.x=0},
aZ:function aZ(){var _=this
_.c=_.b=_.a=0
_.d=6
_.e=16777215
_.f=""},
af:function af(){var _=this
_.d=_.c=_.b=_.a=0
_.e=""},
A:function A(){},
bP:function bP(){},
bQ:function bQ(){},
d7(a,b,c,d,e){var t=a.a
A.a(t,"disc",[b,c,d,12577279,0.28])
A.a(t,"ring",[b,c,d,d*0.07,16777215,0.9])
A.a(t,"arc",[b,c,d*0.8,3.491592653589793,0.9,d*0.12,16777215,0.9])
A.a(t,"arc",[b,c,d*0.84,0.4+Math.sin(e)*0.1,0.8,d*0.08,16751317,0.6])},
an:function an(){var _=this
_.a=50
_.b=0
_.c=11
_.r=_.f=_.e=_.d=0
_.w=!1},
ao:function ao(){var _=this
_.a=50
_.c=_.b=0
_.d=!1},
b3:function b3(a,b,c,d,e){var _=this
_.fr=50
_.fx=0
_.fy=95
_.go=0
_.id=50
_.p3=_.p2=_.p1=_.ok=_.k4=_.k3=_.k2=_.k1=0
_.p4=a
_.R8=b
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=c
_.cy=d
_.db=e
_.dx=1
_.dy=0},
bG:function bG(a){this.a=a},
bH:function bH(a){this.a=a},
ap:function ap(a,b,c,d,e){var _=this
_.fx=_.fr=1
_.fy=0
_.go=2
_.id=0
_.k1=-1
_.ok=_.k4=_.k3=_.k2=0
_.p1=!1
_.p2=a
_.p3=b
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=c
_.cy=d
_.db=e
_.dx=1
_.dy=0},
b6:function b6(){var _=this
_.a=0
_.d=_.c=_.b=!1
_.r=_.f=_.e=0},
b7:function b7(a,b,c,d,e,f){var _=this
_.fr=a
_.fx=b
_.go=2
_.k1=_.id=-1
_.p1=_.ok=_.k4=_.k3=_.k2=0
_.p2=-1
_.p3=c
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=d
_.cy=e
_.db=f
_.dx=1
_.dy=0},
O(a0,a1,a2,a3,a4,a5,a6,a7){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e="disc",d=16766044,c=B.x[a1],b=A.m(c,1780331,0.28),a=a0.a
a.save()
a.move(a2,a3)
a.turn(a5)
t=-a4
s=t*0.82
r=t*0.1
q=a4*0.14
p=a4*0.2
o=t*0.8
n=u.n
a.blob(A.n(A.b([t*0.36,s,r,t*1.12,q,t*1.3,p,t*1.1,a4*0.38,o,0,t*0.6],n)),c,1)
A.a(a,e,[0,0,a4,b,1])
A.a(a,"discR",[0,0,a4*0.955,A.m(c,16777215,0.5),c,1])
A.a(a,"arc",[0,0,a4*0.82,0.5,1.5,a4*0.1,16777215,0.28])
m=a4*0.24
A.a(a,"oval",[t*0.4,t*0.52,m,q,16777215,0.85])
q=a4*0.07
A.a(a,e,[t*0.68,t*0.2,q,16777215,0.7])
l=a4*0.08
A.N(a0,0,l,a4,a6,a7)
if(a1===2){s=t*0.92
r=t*1.35
q=t*0.95
a.blob(A.n(A.b([0,s,t*0.5,r,t*0.62,q],n)),4176232,1)
a.blob(A.n(A.b([0,s,a4*0.5,r,a4*0.62,q],n)),5623677,1)}else if(a1===3){for(s=a4*0.5,t*=0.72,r=a4*0.13,k=0;k<5;++k){j=k*3.141592653589793*2/5
a.disc.apply(a,[s+Math.cos(j)*a4*0.17,t+Math.sin(j)*a4*0.17,r,16777215,1])}A.a(a,e,[s,t,a4*0.12,16763196,1])}else if(a1===4){s=t*0.88
r=t*1.2
q=t*0.62
a.blob(A.n(A.b([0,s,t*0.5,r,t*0.55,q],n)),16735882,1)
a.blob(A.n(A.b([0,s,a4*0.5,r,a4*0.55,q],n)),16735882,1)
A.a(a,e,[0,s,a4*0.13,14236264,1])}else if(a1===5){A.a(a,"arc",[0,a4*0.05,a4*0.93,3.491592653589793,2.441592653589793,a4*0.09,3877731,1])
s=a4*0.17
A.a(a,e,[t*0.92,r,s,16735882,1])
A.a(a,e,[a4*0.92,r,s,16735882,1])}else if(a1===6){a.poly(A.n(A.b([t*0.42,o,0,t*1.4,a4*0.42,o],n)),16777215,1)
a.poly(A.n(A.b([t*0.26,t*1.02,a4*0.16,t*1.18,m,t*1.05,t*0.34,t*0.88],n)),4965887,1)
A.a(a,e,[0,t*1.38,a4*0.13,16766044,1])}else if(a1===7){s=t*0.84
A.P(a0,t*0.5,s,p,0.3,d,1)
A.P(a0,0,t,a4*0.27,0,d,1)
A.P(a0,a4*0.5,s,p,-0.3,d,1)}else if(a1>7){i=a1===8?14477047:16763709
r=t*0.78
p=t*0.56
o=t*1.36
h=t*1.06
g=t*1.5
f=a4*0.56
a.poly(A.n(A.b([t*0.48,r,p,o,t*0.24,h,0,g,m,h,f,o,a4*0.48,r],n)),i,1)
A.a(a,"box",[t*0.5,t*0.9,a4,a4*0.17,a4*0.06,A.m(i,8014336,0.25),1])
A.a(a,e,[0,s,q,16731501,1])
A.a(a,e,[p,o,q,16777215,1])
A.a(a,e,[0,g,l,16777215,1])
A.a(a,e,[f,o,q,16777215,1])}a.restore()},
aq:function aq(){var _=this
_.f=_.e=_.d=_.c=_.b=_.a=0
_.r=4
_.x=_.w=0
_.y=1
_.Q=_.z=0
_.at=_.as=!1},
b8:function b8(a,b,c,d){var _=this
_.fy=190
_.go=70
_.id=50
_.k2=_.k1=0
_.k3=-9
_.ok=_.k4=0
_.p1=1
_.p2=0
_.p3=!1
_.p4=a
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=b
_.cy=c
_.db=d
_.dx=1
_.dy=0},
bM:function bM(){},
cy(a,b,c){if(a===0)return c+b
else if(a===1)return c*b
else if(a===2)return c-b
return B.b.a0(c,b)},
cz(a,b){if(a===0)return"+"+b
else if(a===1)return"\xd7"+b
else if(a===2)return"\u2212"+b
return"\xf7"+b},
K:function K(a){var _=this
_.b=_.a=0
_.c=0.3
_.y=_.x=_.w=_.r=_.f=_.e=_.d=0
_.z=!1
_.Q=a},
bl:function bl(a,b,c,d){var _=this
_.k3=_.k2=_.k1=_.id=_.go=_.fy=_.fx=_.fr=0
_.k4=-1
_.p2=_.p1=_.ok=0
_.p3=15
_.p4=0
_.R8=50
_.RG=0
_.rx=!1
_.ry=a
_.b=200
_.c=28
_.d=8
_.r=_.f=_.e=0
_.y=_.x=_.w=-1
_.z=1
_.Q=100
_.at=_.as=!1
_.ch=_.ay=_.ax=0
_.CW=!1
_.cx=b
_.cy=c
_.db=d
_.dx=1
_.dy=0},
bT:function bT(a){this.a=a},
eV(){v.G.SuuGames=new A.cf().$0()},
aP:function aP(a){this.a=a},
bv:function bv(){},
bw:function bw(){},
ce:function ce(a){this.a=a},
cf:function cf(){},
eY(a){throw A.r(new A.bI("Field '"+a+"' has been assigned during initialization."),new Error())},
C(a){var t
if(typeof a=="function")throw A.i(A.aa("Attempting to rewrap a JS function."))
t=function(b,c){return function(){return b(c)}}(A.ec,a)
t[$.aO()]=a
return t},
d0(a){var t
if(typeof a=="function")throw A.i(A.aa("Attempting to rewrap a JS function."))
t=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.ed,a)
t[$.aO()]=a
return t},
cq(a){var t
if(typeof a=="function")throw A.i(A.aa("Attempting to rewrap a JS function."))
t=function(b,c){return function(d,e){return b(c,d,e,arguments.length)}}(A.ee,a)
t[$.aO()]=a
return t},
ec(a){return a.$0()},
ed(a,b,c){if(c>=1)return a.$1(b)
return a.$0()},
ee(a,b,c,d){if(d>=2)return a.$2(b,c)
if(d===1)return a.$1(b)
return a.$0()},
ef(a,b,c,d,e,f){if(f>=4)return a.$4(b,c,d,e)
if(f===3)return a.$3(b,c,d)
if(f===2)return a.$2(b,c)
if(f===1)return a.$1(b)
return a.$0()},
eg(a,b){return A.dA(a,b,null)},
a(a,b,c){return a[b].apply(a,c)},
eJ(a6,a7,a8,a9){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="boxV",a1=16777215,a2="disc",a3="oval",a4="pet",a5="hat:hat_strawberry"
if(a7==="merge"){t=a6.a
A.a(t,a0,[-5,-5,110,a8+10,0,8176895,14545663,1])
A.a(t,a2,[78,a8*0.2,24,16777215,0.2])
s=a8-3
A.O(a6,7,74,s-20,20,Math.sin(a9)*0.05,0,a9)
A.O(a6,5,38,s-14,14,Math.sin(a9*1.3)*0.08,0,a9+1)
A.O(a6,4,13,s-11.5,11.5,-0.1,0,a9+2)
t=a9*2.4
r=Math.sin(t)
if(r<0)r=-r
A.O(a6,2,55,s-33-r*5,7.6,0.1,0,a9+3)
t=Math.sin(t+1)
if(t<0)t=-t
A.O(a6,1,24,s-29-t*3,5.8,0,0,a9+4)
A.O(a6,0,93,s-4.2,4.2,0,0,a9+5)}else if(a7==="run"){t=a8*0.42
r=a6.a
A.a(r,a0,[-5,-5,110,t+6,0,7127551,15005439,1])
A.a(r,a3,[18,t,40,12,10213792,1])
A.a(r,a3,[84,t,44,14,9097106,1])
A.a(r,a0,[-5,t,110,a8,0,9427337,6274920,1])
q=a8+4
r.poly(A.n(A.b([44,t,56,t,112,q,-12,q],u.n)),12445183,1)
p=A.a8(a9*0.7,1)
for(q=a8*0.6,o=0;o<4;++o){n=(o+p)/4
m=n*n
r.box.apply(r,[50-1.2*m-0.2,t+q*m,0.4+2.4*m,7*m,m,16777215,0.8])}t=a8*0.2
A.a(r,"box",[56,t,32,22,5,8150271,1])
A.a(r,"frame",[56,t,32,22,5,1.8,16777215,1])
q=t+11.4
A.a(r,"text",["\xd72",72,q,14,16777215,4927416,1]);++t
A.a(r,"box",[13,t,30,20,5,1489015,1])
A.a(r,"frame",[13,t,30,20,5,1.6,16777215,1])
A.a(r,"text",["+10",28,q,11,16777215,682821,1])
A.a(r,a3,[50,a8-3,12,2.4,2774726,0.25])
q=a8-14
A.a(r,"discR",[50,q,11,12446719,3647487,1])
r.save()
r.move(50,q)
r.turn(a9*4)
A.a(r,"arc",[0,0,7.4,0,1.4,1.2,16777215,0.5])
A.a(r,"arc",[0,0,7.4,3,1.4,1.2,16777215,0.5])
r.restore()
A.a(r,a4,[50,a8-23,Math.min(31,a8-27),1,a9,!0])}else if(a7==="jump"){t=a6.a
A.a(t,a0,[-5,-5,110,a8+10,0,4935608,16758696,1])
for(r=a8*0.6,q=a9*2,o=0;o<14;++o){l=o*37.7
k=o*23.3
t.disc.apply(t,[l-100*B.a.i(l/100),k-r*B.a.i(k/r),0.5+B.b.l(o,3)*0.3,16777215,0.5+0.5*Math.sin(q+o)])}A.a(t,a2,[83,a8*0.24,9,16052702,1])
A.a(t,a2,[80,a8*0.22,1.8,14341822,1])
A.q(a6,20,a8*0.4,11,a1,14471413,0.9)
A.q(a6,80,a8*0.66,13,16770723,16234837,1)
A.q(a6,46,a8-7,17,a1,14141682,1)
j=Math.sin(a9*2.6)
if(j<0)j=-j
A.br(a6,64,a8*0.34+Math.sin(a9*3)*1.2,4,3651327)
A.a(t,a4,[46,a8-9-j*a8*0.3,32,2,a9,!0])}else if(a7==="catch"){t=a6.a
A.a(t,a0,[-5,-5,110,a8+10,0,7191031,14545919,1])
A.a(t,a3,[50,a8+6,80,18,8310911,1])
for(r=a9*26,q=a8+16,o=0;o<6;++o){l=o*31+r
k=B.a.i(l/q)
i=B.b.l(o,3)===1?16760878:3647487
A.br(a6,9+o*16.4,l-q*k-10,3.6,i)}A.q(a6,24,9,17,a1,13032693,1)
A.q(a6,74,7,20,a1,13032693,1)
h=50+Math.sin(a9*1.4)*14
A.a(t,a4,[h,a8-3,34,5,a9,!1])
r=a8-41
q=a8-32
t.poly(A.n(A.b([h-13,r,h+13,r,h+8.6,q,h-8.6,q],u.n)),16740247,1)
A.a(t,a3,[h,r,13,3.2,16757704,1])
A.a(t,a3,[h,a8-40.8,11,2.2,3647487,1])}else{t=a8+10
r=a6.a
q=a8+8
if(a7==="math"){A.a(r,a0,[-5,-5,110,t,0,11111423,16770033,1])
A.a(r,a3,[50,q,80,20,16756943,1])
g=[16740247,3647487,16758062]
m=["7","5","9"]
f=[20,80,50]
e=[0.4,0.34,0.2]
for(t=a9*1.7,o=0;o<3;++o){q=e[o]
l=Math.sin(t+o*2)
k=o===2?3:0
d=a8*q+l*2+k
k=f[o]
r.line.apply(r,[k,d+12,k,d+23,0.7,16777215,1])
l=g[o]
r.disc.apply(r,[k,d,13,A.m(l,2101312,0.2),1])
r.discR.apply(r,[k,d,12.6,A.m(l,a1,0.5),l,1])
r.text.apply(r,[m[o],k,d,12,16777215,A.m(l,2101312,0.42),1])}A.a(r,a4,[50,a8-2,34,3,a9,!0])}else{A.a(r,a0,[-5,-5,110,t,0,5752808,14219238,1])
A.a(r,a3,[50,q,80,20,8835743,1])
c=[a5,"hat:hat_frog",a5]
for(t=a8*0.36,q=a9*1.1,o=0;o<3;++o){l=Math.sin(q+o*0.5)*2.6
if(l<-1)b=-1
else b=l>1?1:l
r.save()
l=o===1?-3:1
r.move(19+o*31,t+l)
r.turn((o-1)*0.1)
l=b<0?-b:b
r.zoom(Math.max(0.05,l),1)
r.box.apply(r,[-13.5,-14.33,27,31.86,5,1399672,0.28])
r.box.apply(r,[-13.5,-15.93,27,31.86,5,16777215,1])
if(b>0){r.boxV.apply(r,[-12.3,-14.73,24.6,29.46,4,16775142,16770754,1])
a=c[o].split(":")
r.product.apply(r,[a[0],a[1],0,0,21.060000000000002])}else{r.boxV.apply(r,[-12.3,-14.73,24.6,29.46,4,8364799,4942832,1])
A.a6(a6,0,1,5,a1,0.95)
A.N(a6,0,1.4,4.4,2,a9)}r.restore()}A.a(r,a4,[50,a8-2,30,0,a9,!0])}}}},B={}
var w=[A,J,B]
var $={}
A.ck.prototype={}
J.b_.prototype={
S(a,b){return a===b},
gp(a){return A.bj(a)},
h(a){return"Instance of '"+A.bk(a)+"'"},
au(a,b){throw A.i(A.cH(a,b))},
gm(a){return A.V(A.cr(this))}}
J.b1.prototype={
h(a){return String(a)},
gp(a){return a?519018:218159},
gm(a){return A.V(u.y)},
$if:1,
$iM:1}
J.ah.prototype={
S(a,b){return null==b},
h(a){return"null"},
gp(a){return 0},
$if:1}
J.ak.prototype={$ik:1}
J.H.prototype={
gp(a){return 0},
h(a){return String(a)}}
J.bi.prototype={}
J.az.prototype={}
J.G.prototype={
h(a){var t=a[$.aO()]
if(t==null)return this.aH(a)
return"JavaScript function for "+J.a9(t)}}
J.aj.prototype={
gp(a){return 0},
h(a){return String(a)}}
J.al.prototype={
gp(a){return 0},
h(a){return String(a)}}
J.h.prototype={
V(a,b){a.$flags&1&&A.bt(a,29)
a.push(b)},
L(a,b){a.$flags&1&&A.bt(a,16)
this.aM(a,b,!0)},
aM(a,b,c){var t,s,r,q=[],p=a.length
for(t=0;t<p;++t){s=a[t]
if(!b.$1(s))q.push(s)
if(a.length!==p)throw A.i(A.E(a))}r=q.length
if(r===p)return
this.sq(a,r)
for(t=0;t<q.length;++t)a[t]=q[t]},
aj(a,b){a.$flags&1&&A.bt(a,"addAll",2)
this.aJ(a,b)
return},
aJ(a,b){var t,s=b.length
if(s===0)return
if(a===b)throw A.i(A.E(a))
for(t=0;t<s;++t)a.push(b[t])},
aQ(a){a.$flags&1&&A.bt(a,"clear","clear")
a.length=0},
D(a,b){return a[b]},
aT(a,b){var t
for(t=0;t<a.length;++t)if(J.ci(a[t],b))return!0
return!1},
h(a){return A.cj(a,"[","]")},
gJ(a){return new J.aR(a,a.length,A.aK(a).u("aR<1>"))},
gp(a){return A.bj(a)},
sq(a,b){a.$flags&1&&A.bt(a,"set length","change the length of")
if(b>a.length)A.aK(a).c.a(null)
a.length=b},
$ij:1}
J.b0.prototype={
bo(a){var t,s,r
if(!Array.isArray(a))return null
t=a.$flags|0
if((t&4)!==0)s="const, "
else if((t&2)!==0)s="unmodifiable, "
else s=(t&1)!==0?"fixed, ":""
r="Instance of '"+A.bk(a)+"'"
if(s==="")return r
return r+" ("+s+"length: "+a.length+")"}}
J.bF.prototype={}
J.aR.prototype={
gv(){var t=this.d
return t==null?this.$ti.c.a(t):t},
n(){var t,s=this,r=s.a,q=r.length
if(s.b!==q)throw A.i(A.u(r))
t=s.c
if(t>=q){s.d=null
return!1}s.d=r[t]
s.c=t+1
return!0}}
J.ai.prototype={
i(a){var t,s
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){t=a|0
return a===t?t:t-1}s=Math.floor(a)
if(isFinite(s))return s
throw A.i(A.cM(""+a+".floor()"))},
h(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gp(a){var t,s,r,q,p=a|0
if(a===p)return p&536870911
t=Math.abs(a)
s=Math.log(t)/0.6931471805599453|0
r=Math.pow(2,s)
q=t<1?t/r:r/t
return((q*9007199254740992|0)+(q*3542243181176521|0))*599197+s*1259&536870911},
l(a,b){var t=a%b
if(t===0)return 0
if(t>0)return t
return t+b},
a0(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.ai(a,b)},
A(a,b){return(a|0)===a?a/b|0:this.ai(a,b)},
ai(a,b){var t=a/b
if(t>=-2147483648&&t<=2147483647)return t|0
if(t>0){if(t!==1/0)return Math.floor(t)}else if(t>-1/0)return Math.ceil(t)
throw A.i(A.cM("Result of truncating division is "+A.e(t)+": "+A.e(a)+" ~/ "+b))},
gm(a){return A.V(u.o)},
$id:1}
J.ag.prototype={
gm(a){return A.V(u.S)},
$if:1,
$ic:1}
J.b2.prototype={
gm(a){return A.V(u.i)},
$if:1}
J.Z.prototype={
h(a){return a},
gp(a){var t,s,r
for(t=a.length,s=0,r=0;r<t;++r){s=s+a.charCodeAt(r)&536870911
s=s+((s&524287)<<10)&536870911
s^=s>>6}s=s+((s&67108863)<<3)&536870911
s^=s>>11
return s+((s&16383)<<15)&536870911},
gm(a){return A.V(u.N)},
$if:1,
$it:1}
A.bI.prototype={
h(a){return"LateInitializationError: "+this.a}}
A.ac.prototype={}
A.I.prototype={
gJ(a){var t=this
return new A.a_(t,t.gq(t),A.aM(t).u("a_<I.E>"))},
ab(a,b){var t,s,r,q=this,p=q.gq(q)
if(b.length!==0){if(p===0)return""
t=A.e(q.D(0,0))
if(p!==q.gq(q))throw A.i(A.E(q))
for(s=t,r=1;r<p;++r){s=s+b+A.e(q.D(0,r))
if(p!==q.gq(q))throw A.i(A.E(q))}return s.charCodeAt(0)==0?s:s}else{for(r=0,s="";r<p;++r){s+=A.e(q.D(0,r))
if(p!==q.gq(q))throw A.i(A.E(q))}return s.charCodeAt(0)==0?s:s}},
bn(a){var t,s=this,r=A.dy(A.aM(s).u("I.E"))
for(t=0;t<s.gq(s);++t)r.V(0,s.D(0,t))
return r}}
A.a_.prototype={
gv(){var t=this.d
return t==null?this.$ti.c.a(t):t},
n(){var t,s=this,r=s.a,q=J.eL(r),p=q.gq(r)
if(s.b!==p)throw A.i(A.E(r))
t=s.c
if(t>=p){s.d=null
return!1}s.d=q.D(r,t);++s.c
return!0}}
A.R.prototype={
gq(a){return this.a.length},
D(a,b){return this.b.$1(J.dg(this.a,b))}}
A.ad.prototype={}
A.a2.prototype={
gp(a){var t=this._hashCode
if(t!=null)return t
t=664597*B.J.gp(this.a)&536870911
this._hashCode=t
return t},
h(a){return'Symbol("'+this.a+'")'},
S(a,b){if(b==null)return!1
return b instanceof A.a2&&this.a===b.a},
$ibW:1}
A.aW.prototype={}
A.aV.prototype={
h(a){return A.bK(this)}}
A.aX.prototype={
P(a,b){var t,s,r,q=this,p=q.$keys
if(p==null){p=Object.keys(q.a)
q.$keys=p}p=p
t=q.b
for(s=p.length,r=0;r<s;++r)b.$2(p[r],t[r])}}
A.bE.prototype={
gba(){var t=this.a
return t},
gbi(){var t,s,r,q,p=this
if(p.c===1)return B.y
t=p.d
s=t.length-p.e.length-p.f
if(s===0)return B.y
r=[]
for(q=0;q<s;++q)r.push(t[q])
r.$flags=3
return r},
gbe(){var t,s,r,q,p,o,n=this
if(n.c!==0)return B.z
t=n.e
s=t.length
r=n.d
q=r.length-s-n.f
if(s===0)return B.z
p=new A.am(u.M)
for(o=0;o<s;++o)p.aA(0,new A.a2(t[o]),r[q+o])
return new A.aW(p,u.Z)}}
A.bR.prototype={
$2(a,b){var t=this.a
t.b=t.b+"$"+a
this.b.push(a)
this.c.push(b);++t.a}}
A.aw.prototype={}
A.Q.prototype={
h(a){var t=this.constructor,s=t==null?null:t.name
return"Closure '"+A.de(s==null?"unknown":s)+"'"},
gbr(){return this},
$C:"$1",
$R:1,
$D:null}
A.bz.prototype={$C:"$0",$R:0}
A.bA.prototype={$C:"$2",$R:2}
A.bX.prototype={}
A.bV.prototype={
h(a){var t=this.$static_name
if(t==null)return"Closure of unknown static method"
return"Closure '"+A.de(t)+"'"}}
A.ab.prototype={
S(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.ab))return!1
return this.$_target===b.$_target&&this.a===b.a},
gp(a){return(A.eX(this.a)^A.bj(this.$_target))>>>0},
h(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.bk(this.a)+"'")}}
A.bU.prototype={
h(a){return"RuntimeError: "+this.a}}
A.c3.prototype={}
A.am.prototype={
aU(a){var t=this.b
if(t==null)return!1
return t[a]!=null},
az(a,b){var t,s,r,q,p=null
if(typeof b=="string"){t=this.b
if(t==null)return p
s=t[b]
r=s==null?p:s.b
return r}else if(typeof b=="number"&&(b&0x3fffffff)===b){q=this.c
if(q==null)return p
s=q[b]
r=s==null?p:s.b
return r}else return this.b5(b)},
b5(a){var t,s,r=this.d
if(r==null)return null
t=r[this.aq(a)]
s=this.ar(t,a)
if(s<0)return null
return t[s].b},
aA(a,b,c){var t,s,r,q,p,o,n=this
if(typeof b=="string"){t=n.b
n.af(t==null?n.b=n.a7():t,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){s=n.c
n.af(s==null?n.c=n.a7():s,b,c)}else{r=n.d
if(r==null)r=n.d=n.a7()
q=n.aq(b)
p=r[q]
if(p==null)r[q]=[n.a4(b,c)]
else{o=n.ar(p,b)
if(o>=0)p[o].b=c
else p.push(n.a4(b,c))}}},
P(a,b){var t=this,s=t.e,r=t.r
while(s!=null){b.$2(s.a,s.b)
if(r!==t.r)throw A.i(A.E(t))
s=s.c}},
af(a,b,c){var t=a[b]
if(t==null)a[b]=this.a4(b,c)
else t.b=c},
a4(a,b){var t=this,s=new A.bJ(a,b)
if(t.e==null)t.e=t.f=s
else t.f=t.f.c=s;++t.a
t.r=t.r+1&1073741823
return s},
aq(a){return J.bu(a)&1073741823},
ar(a,b){var t,s
if(a==null)return-1
t=a.length
for(s=0;s<t;++s)if(J.ci(a[s].a,b))return s
return-1},
h(a){return A.bK(this)},
a7(){var t=Object.create(null)
t["<non-identifier-key>"]=t
delete t["<non-identifier-key>"]
return t}}
A.bJ.prototype={}
A.ca.prototype={
$1(a){return this.a(a)}}
A.cb.prototype={
$2(a,b){return this.a(a,b)}}
A.cc.prototype={
$1(a){return this.a(a)}}
A.a0.prototype={
gm(a){return B.O},
$if:1}
A.at.prototype={}
A.b9.prototype={
gm(a){return B.P},
$if:1}
A.a1.prototype={
gq(a){return a.length},
$iv:1}
A.ar.prototype={$ij:1}
A.as.prototype={$ij:1}
A.ba.prototype={
gm(a){return B.Q},
$if:1}
A.bb.prototype={
gm(a){return B.R},
$if:1}
A.bc.prototype={
gm(a){return B.S},
$if:1}
A.bd.prototype={
gm(a){return B.T},
$if:1}
A.be.prototype={
gm(a){return B.U},
$if:1}
A.bf.prototype={
gm(a){return B.V},
$if:1}
A.bg.prototype={
gm(a){return B.W},
$if:1}
A.au.prototype={
gm(a){return B.X},
gq(a){return a.length},
$if:1}
A.bh.prototype={
gm(a){return B.Y},
gq(a){return a.length},
$if:1}
A.aB.prototype={}
A.aC.prototype={}
A.aD.prototype={}
A.aE.prototype={}
A.z.prototype={
u(a){return A.c6(v.typeUniverse,this,a)},
bs(a){return A.dX(v.typeUniverse,this,a)}}
A.bo.prototype={}
A.c4.prototype={
h(a){return A.w(this.a,null)}}
A.c0.prototype={
h(a){return this.a}}
A.bp.prototype={}
A.aA.prototype={
gJ(a){var t=this,s=new A.a3(t,t.r,A.aM(t).u("a3<1>"))
s.c=t.e
return s},
V(a,b){var t,s,r=this
if(typeof b=="string"&&b!=="__proto__"){t=r.b
return r.ag(t==null?r.b=A.cn():t,b)}else if(typeof b=="number"&&(b&1073741823)===b){s=r.c
return r.ag(s==null?r.c=A.cn():s,b)}else return r.aI(b)},
aI(a){var t,s,r=this,q=r.d
if(q==null)q=r.d=A.cn()
t=r.aK(a)
s=q[t]
if(s==null)q[t]=[r.a8(a)]
else{if(r.aL(s,a)>=0)return!1
s.push(r.a8(a))}return!0},
ag(a,b){if(a[b]!=null)return!1
a[b]=this.a8(b)
return!0},
a8(a){var t=this,s=new A.c2(a)
if(t.e==null)t.e=t.f=s
else t.f=t.f.b=s;++t.a
t.r=t.r+1&1073741823
return s},
aK(a){return J.bu(a)&1073741823},
aL(a,b){var t,s
if(a==null)return-1
t=a.length
for(s=0;s<t;++s)if(J.ci(a[s].a,b))return s
return-1}}
A.c2.prototype={}
A.a3.prototype={
gv(){var t=this.d
return t==null?this.$ti.c.a(t):t},
n(){var t=this,s=t.c,r=t.a
if(t.b!==r.r)throw A.i(A.E(r))
else if(s==null){t.d=null
return!1}else{t.d=s.a
t.c=s.b
return!0}}}
A.l.prototype={
gJ(a){return new A.a_(a,a.length,A.aN(a).u("a_<l.E>"))},
D(a,b){return a[b]},
h(a){return A.cj(a,"[","]")}}
A.b4.prototype={
h(a){return A.bK(this)}}
A.bL.prototype={
$2(a,b){var t,s=this.a
if(!s.a)this.b.a+=", "
s.a=!1
s=this.b
t=A.e(a)
s.a=(s.a+=t)+": "
t=A.e(b)
s.a+=t}}
A.bq.prototype={}
A.b5.prototype={
P(a,b){this.a.P(0,b)},
h(a){return A.bK(this.a)}}
A.bm.prototype={}
A.ax.prototype={
h(a){return A.cj(this,"{","}")},
ab(a,b){var t,s,r,q,p=A.dJ(this,this.r,A.aM(this).c)
if(!p.n())return""
t=p.d
s=J.a9(t==null?p.$ti.c.a(t):t)
if(!p.n())return s
t=p.$ti.c
if(b.length===0){r=s
do{q=p.d
r+=A.e(q==null?t.a(q):q)}while(p.n())
t=r}else{r=s
do{q=p.d
r=r+b+A.e(q==null?t.a(q):q)}while(p.n())
t=r}return t.charCodeAt(0)==0?t:t}}
A.aF.prototype={}
A.aJ.prototype={}
A.bO.prototype={
$2(a,b){var t=this.b,s=this.a,r=(t.a+=s.a)+a.a
t.a=r
t.a=r+": "
r=A.X(b)
t.a+=r
s.a=", "}}
A.c_.prototype={
h(a){return this.ah()}}
A.bC.prototype={}
A.bx.prototype={
h(a){var t=this.a
if(t!=null)return"Assertion failed: "+A.X(t)
return"Assertion failed"}}
A.bY.prototype={}
A.aQ.prototype={
ga6(){return"Invalid argument"+(!this.a?"(s)":"")},
ga5(){return""},
h(a){var t=this,s=t.c,r=s==null?"":" ("+s+")",q=t.d,p=q==null?"":": "+A.e(q),o=t.ga6()+r+p
if(!t.a)return o
return o+t.ga5()+": "+A.X(t.gaa())},
gaa(){return this.b}}
A.bS.prototype={
gaa(){return this.b},
ga6(){return"RangeError"},
ga5(){var t,s=this.e,r=this.f
if(s==null)t=r!=null?": Not less than or equal to "+A.e(r):""
else if(r==null)t=": Not greater than or equal to "+A.e(s)
else if(r>s)t=": Not in inclusive range "+A.e(s)+".."+A.e(r)
else t=r<s?": Valid value range is empty":": Only valid value is "+A.e(s)
return t}}
A.bD.prototype={
gaa(){return this.b},
ga6(){return"RangeError"},
ga5(){if(this.b<0)return": index must not be negative"
var t=this.f
if(t===0)return": no indices are valid"
return": index should be less than "+t}}
A.bN.prototype={
h(a){var t,s,r,q,p,o,n,m,l=this,k={},j=new A.ay("")
k.a=""
t=l.c
for(s=t.length,r=0,q="",p="";r<s;++r,p=", "){o=t[r]
j.a=q+p
q=A.X(o)
q=j.a+=q
k.a=", "}l.d.P(0,new A.bO(k,j))
n=A.X(l.a)
m=j.h(0)
return"NoSuchMethodError: method not found: '"+l.b.a+"'\nReceiver: "+n+"\nArguments: ["+m+"]"}}
A.bn.prototype={
h(a){return"Unsupported operation: "+this.a}}
A.bZ.prototype={
h(a){return"UnimplementedError: "+this.a}}
A.bB.prototype={
h(a){var t=this.a
if(t==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.X(t)+"."}}
A.Y.prototype={
gq(a){var t,s=this.gJ(this)
for(t=0;s.n();)++t
return t},
D(a,b){var t,s
A.dD(b,"index")
t=this.gJ(this)
for(s=b;t.n();){if(s===0)return t.gv();--s}throw A.i(A.dt(b,b-s,this,"index"))},
h(a){return A.dx(this,"(",")")}}
A.av.prototype={
gp(a){return A.p.prototype.gp.call(this,0)},
h(a){return"null"}}
A.p.prototype={$ip:1,
S(a,b){return this===b},
gp(a){return A.bj(this)},
h(a){return"Instance of '"+A.bk(this)+"'"},
au(a,b){throw A.i(A.cH(this,b))},
gm(a){return A.eN(this)},
toString(){return this.h(this)}}
A.ay.prototype={
h(a){var t=this.a
return t.charCodeAt(0)==0?t:t}}
A.F.prototype={
ah(){return"GamePet."+this.b}}
A.aY.prototype={}
A.aT.prototype={}
A.aU.prototype={
F(){this.Q=160
this.y=this.z=40},
K(a,b){this.fx=a},
X(a,b){this.fx=a},
G(a){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=h.ok+=a,f=h.fr,e=h.fx
if(e<11)e=11
else if(e>89)e=89
e=f+(e-f)*Math.min(1,a*13)
h.fr=e
t=h.fy
e=(e-f)/a/110
if(e<-1)e=-1
else if(e>1)e=1
h.fy=t+(e-t)*Math.min(1,a*9)
h.id=Math.max(0,h.id-a)
h.k1=Math.max(0,h.k1-a)
h.k2=Math.max(0,h.k2-a)
h.k4=Math.max(0,h.k4-a*2.4)
h.p1=Math.max(0,h.p1-a*2)
if((h.go-=a)<=0){g/=40
if(g<0)s=0
else s=g>1?1:g
r=new A.aT()
r.b=-6
r.d=h.j()*6
r.c=(52+40*s)*h.Y(0.88,1.12)
if(h.id>0){g=r.f=1
e=50+Math.sin(h.ok*2.6)*34+h.Y(-6,6)
if(e<9)e=9
else if(e>91)e=91
r.a=e
r.c=92
h.go=0.15}else{r.a=h.Y(9,91)
q=h.j()
if(q<0.07){r.f=1
g=1}else if(q<0.18+0.14*s&&h.ok>3){r.f=2
g=2}else if(q>0.965){r.f=3
g=3}else g=0
h.go=(0.62+-0.32*s)*h.Y(0.8,1.2)}if(g===1)g=4.2
else g=g===2?4.6:4
r.e=g
h.p3.push(r)}p=h.b-h.d-13-31
for(g=h.p3,e=g.length,t=p+2,o=p-1,n=0;n<g.length;g.length===e||(0,A.u)(g),++n){r=g[n]
m=r.b
r.b=m+r.c*a
l=r.a
k=Math.cos(h.ok*2+r.d)
j=h.id>0?2:5
j=r.a=l+k*a*j
l=!r.r
k=!1
if(l)if(m<t)if(r.b>=o){k=j-h.fr
k=(k<0?-k:k)<12.5}if(k){r.r=!0
h.bj(0,r)}else if(l&&r.b>h.b-h.d-13+4){r.r=!0
l=h.b
k=h.d
i=r.f===2?16761404:12446719
h.k(j,l-k-13+4,i,4,20,0)
if(r.f===0&&h.id<=0)h.r=h.p2=0}}B.c.L(g,new A.by())},
bj(a,b){var t,s,r,q,p=this,o=p.b-p.d-13-31,n=b.f
if(n===2){p.r=p.p2=0
p.k3=Math.max(0,p.k3-0.25)
p.k1=0.6
n=p.e
t=Math.min(3,n)
p.e=n-t
p.a3(1)
p.t(b.a,o-8,"\u2212"+A.e(t),14693726,8)
p.k(b.a,o,16761404,14,50,0)
p.cx.push(B.e)
return}p.k4=1
if(n===3){p.y=Math.min(p.z,p.y+3)
p.t(b.a,o-8,"+3 \u23f1",8150271,7)
p.k(b.a,o,12166655,10,44,1)
p.cx.push(B.f)
return}if(p.id<=0)++p.p2
s=p.r=Math.min(3,1+B.b.A(p.p2,5))
n=n===1
if(n)s=3
p.e+=s
p.k3=Math.min(1,p.k3+0.05)
r=b.a
n=n?13203968:2774726
p.t(r,o-8,"+"+A.e(s),n,6+s)
n=b.a
r=b.f===1
q=r?16763709:5882879
p.k(n,o,q,7,42,r?1:2)
n=b.f===1?B.m:B.j
r=p.cx
r.push(n)
if(p.p2>=12&&p.id<=0){p.p2=0
p.k2=p.id=4.2
p.k3=p.p1=1
p.Z(p.fr,o,16766044,20)
r.push(B.k)}},
C(a3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=16777215,a1="oval",a2=a.id
a2=Math.min(a2,4.2-a2)*3
if(a2<0)t=0
else t=a2>1?1:a2
a2=a3.a
A.a(a2,"boxV",[-5,-5,110,a.b+10,0,A.m(7191031,16752222,t),A.m(14545919,16773304,t),1])
if(a.id>0)for(s=u.n,r=0.2*t,q=0;q<9;++q){p=q*3.141592653589793*2/9+a.ay*0.35
o=p+0.32
a2.poly(A.n(A.b([50,a.b*0.36,50+Math.cos(p)*150,a.b*0.36+Math.sin(p)*150,50+Math.cos(o)*150,a.b*0.36+Math.sin(o)*150],s)),16777215,r)}A.q(a3,16+Math.sin(a.ay*0.5)*4,a.c+20,19,A.m(16251903,16774874,t),A.m(12178416,16767123,t),1)
A.q(a3,56+Math.sin(a.ay*0.4+2)*4,a.c+16,22,A.m(a0,16776170,t),A.m(13032693,16768412,t),1)
A.q(a3,92+Math.sin(a.ay*0.6+4)*3,a.c+23,17,A.m(16251903,16774874,t),A.m(12178416,16767123,t),1)
s=Math.sin(a.ay*0.4+2)
r=a.c
o=a.id>0?0:2
A.N(a3,56+s*4,r+11,10,o,a.ay)
n=a.b-a.d-13
A.a(a2,a1,[14,n+3,44,22,10148757,1])
A.a(a2,a1,[88,n+4,50,25,8834952,1])
for(s=n-15,q=0;q<9;++q)a2.box.apply(a2,[5+q*11.4-2.4,s,4.8,18,2.2,16777215,0.92])
A.a(a2,"box",[-3,n-10,106,3,1.5,15857404,1])
A.a(a2,"boxV",[-5,n-0.5,110,a.b-n+6,0,8310911,5223776,1])
for(s=n+6,q=0;q<7;++q){m=7+q*14.6
r=B.b.l(q,3)
l=s+r*4
if(r===0)k=16748465
else k=r===1?16769146:a0
a2.disc.apply(a2,[m-1.1,l,1.1,k,1])
a2.disc.apply(a2,[m+1.1,l,1.1,k,1])
a2.disc.apply(a2,[m,l-1.1,1.1,k,1])
a2.disc.apply(a2,[m,l+1.1,1.1,k,1])
a2.disc.apply(a2,[m,l,0.8,16758062,1])}a.R(a3)
A.a(a2,a1,[a.fr,n+1.6,13,2.8,3045956,0.35])
for(s=a.p3,r=s.length,j=0;j<s.length;s.length===r||(0,A.u)(s),++j){i=s[j]
o=i.b
h=a.b
g=h*0.4
g=(o-g)/g
if(g<0)f=0
else f=g>1?1:g
a2.oval.apply(a2,[i.a,h-a.d-13+2.4,3.2,0.9,3045956,f*0.3])
o=i.f
if(o===2){e=i.e
a2.save()
a2.move(i.a,i.b)
a2.turn(Math.sin(a.ay*2.4+i.d)*0.2)
o=-e
h=o*1.25
g=e*2.5
d=e*1.8
c=e*0.42
a2.box.apply(a2,[h,o*0.75,g,d,c,14256658,1])
a2.boxV.apply(a2,[h,o*0.95,g,d,c,16769658,16761404,1])
a2.disc.apply(a2,[o*0.98,o*0.6,e*0.13,15311142,1])
a2.disc.apply(a2,[o*0.86,e*0.52,e*0.15,15311142,1])
a2.disc.apply(a2,[e*0.92,o*0.42,e*0.16,15311142,1])
a2.disc.apply(a2,[e*0.98,e*0.48,e*0.12,15311142,1])
A.N(a3,0,0,e*0.95,1,a.ay+i.d)
a2.restore()}else if(o===3){a2.disc.apply(a2,[i.a,i.b,i.e*1.2,8150271,1])
a2.disc.apply(a2,[i.a,i.b,i.e*0.95,16777215,1])
o=i.a
h=i.b
a2.line.apply(a2,[o,h,o,h-i.e*0.6,0.7,2761552,1])
h=i.a
o=i.b
g=i.e
a2.line.apply(a2,[h,o,h+g*0.45,o+g*0.2,0.7,2761552,1])
a2.box.apply(a2,[i.a-1.2,i.b-i.e*1.75,2.4,2,0.8,8150271,1])}else{k=o===1?16760878:3647487
o=i.a
h=i.b
g=i.e
a2.line.apply(a2,[o,h-g*2.4,o,h-g*4,g*0.5,16777215,0.35])
A.br(a3,i.a,i.b,i.e,k)
g=i.a
h=i.b
o=i.e
A.N(a3,g,h+o*0.1,o*0.95,0,a.ay+i.d)
if(i.f===1){o=i.a
h=i.e
g=i.b
d=a.ay
A.P(a3,o+h,g-h*0.9,1.5,d*3,a0,0.6+0.4*Math.sin(d*9+i.d))}}}a2.save()
a2.move(a.fr,n+2)
a2.turn(a.fy*0.16)
if(a.k1>0||a.at)s=B.h
else if(a.k2>0)s=B.i
else{s=a.fy
s=(s<0?-s:s)>0.08?B.v:B.n}A.a(a2,"pet",[0,0,30,s.a,a.ay,!1])
s=Math.sin(a.ay*9)
r=a.fy
s=-33+s*(r<0?-r:r)*0.8
r=s+9.4
A.a(a2,a1,[0,r,8.4,2,13187688,1])
o=u.n
a2.poly(A.n(A.b([-13,s,13,s,8.6,r,-8.6,r],o)),16740247,1)
r=s+1
h=s+9.6
a2.poly(A.n(A.b([-12,r,-6,r,-4.4,h,-8.2,h],o)),16777215,0.3)
A.a(a2,a1,[0,s,13,3.2,16757704,1])
A.a(a2,a1,[0,s+0.3,11.2,2.4,12073570,1])
o=a.k3
if(o>0.02){r=a.k4
h=Math.sin(a.ay*26)
o=o*1.6*0.4
A.a(a2,a1,[0,s+0.9-o,10.6,1.6+a.k3*1.1+r*h*0.5,3647487,1])
A.a(a2,a1,[-3,s+0.5-o,4,0.7,12446719,0.9])}a2.restore()
a.M(a3)
if(a.id<=0&&!a.at)for(q=0;q<12;++q){b=q<a.p2
s=a.b
r=a.d
o=b?1.7:1.3
h=b?16766044:a0
g=b?1:0.5
a2.disc.apply(a2,[50+(q-5.5)*4.6,s-r-1.6,o,h,g])}s=a.p1
if(s>0)A.a(a2,"box",[-5,-5,110,a.b+10,0,16777215,s*0.5])
A.d8(a3,a.b-a.d-24-40,a.ay)}}
A.by.prototype={
$1(a){return a.r}}
A.y.prototype={
ah(){return"GameCue."+this.b}}
A.ae.prototype={}
A.aZ.prototype={}
A.af.prototype={}
A.A.prototype={
F(){},
G(a){},
C(a){},
K(a,b){},
X(a,b){},
av(a,b){},
T(){return A.b([],u.H)},
a_(){var t=this.e/this.Q
if(t<0)t=0
else if(t>1)t=1
return t},
a9(a){var t,s,r=this
if(r.as)return
t=r.dy
if(a<0)s=0
else s=a>0.05?0.05:a
r.dy=t+s
while(t=r.dy,t>=0.016666666666666666){r.dy=t-0.016666666666666666
r.bk(0.016666666666666666)}},
bk(a){var t,s=this
s.ay+=a
t=s.ch
s.ch=t>0?Math.max(0,t-a*3):0
s.aF(a)
if(s.at){if((s.ax+=a)>0.9)s.as=!0
return}t=s.y
if(t>=0){t=Math.max(0,t-a)
s.y=t
if(t<=0){s.N()
return}}s.G(a)},
N(){if(this.at)return
this.at=!0
this.ax=0},
j(){var t=this.dx
t=(B.b.l((t>>>16)*1103515245,32768)*65536+(t&65535)*1103515245+12345)%2147483648
this.dx=t
return(t>>>8)/8388608},
Y(a,b){return a+(b-a)*this.j()},
E(a){return Math.min(a-1,B.a.i(this.j()*a))},
a3(a){if(!this.CW)this.ch=Math.max(this.ch,a)},
k(a,b,c,d,e,f){var t,s,r,q,p,o,n=this
if(n.CW)return
for(t=e*0.25,s=n.cy,r=0;r<d;++r){if(s.length>=140)return
q=new A.ae()
p=(r+n.j())/d*2*3.141592653589793
o=e*(0.55+0.45*n.j())
q.a=a
q.b=b
q.c=Math.cos(p)*o
q.d=Math.sin(p)*o-t
q.f=0.45+0.3*n.j()
q.r=1+1.4*n.j()
q.w=c
q.x=f
s.push(q)}},
Z(a,b,c,d){var t
if(this.CW)return
t=new A.ae()
t.a=a
t.b=b
t.r=d
t.f=0.4
t.w=c
t.x=3
this.cy.push(t)},
t(a,b,c,d,e){var t,s,r=this.db
if(r.length>10)return
t=new A.aZ()
if(a<12)s=12
else s=a>88?88:a
t.a=s
t.b=b
t.f=c
t.e=d
t.d=e
r.push(t)},
aF(a){var t,s,r,q,p,o,n,m,l
for(t=this.cy,s=t.length,r=70*a,q=1-1.6*a,p=0;p<s;++p){o=t[p]
o.e+=a
n=o.a
m=o.c
o.a=n+m*a
n=o.b
l=o.d
o.b=n+l*a
o.d=l+r
o.c=m*q}B.c.L(t,new A.bP())
for(t=this.db,s=t.length,r=13*a,p=0;p<s;++p){o=t[p]
o.c+=a
o.b-=r}B.c.L(t,new A.bQ())},
R(a){var t=this,s=a.a
s.save()
if(t.ch>0)s.move(Math.sin(t.ay*71)*t.ch*1.6,Math.cos(t.ay*57)*t.ch*1.2)},
M(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g
for(t=this.cy,s=t.length,r=a.a,q=0;q<t.length;t.length===s||(0,A.u)(t),++q){p=t[q]
o=p.e
n=o/p.f
m=1-n*n
l=p.x
if(l===3)r.ring.apply(r,[p.a,p.b,p.r*(0.6+0.9*n),1.6*(1-n)+0.2,p.w,m*0.8])
else if(l===2)A.a6(a,p.a,p.b,p.r,p.w,m)
else{k=p.a
j=p.b
i=p.r
h=p.w
if(l===1)A.P(a,k,j,i*1.3,o*5,h,m)
else r.disc.apply(r,[k,j,i*(1-0.6*n),h,m])}}for(t=this.db,s=t.length,q=0;q<t.length;t.length===s||(0,A.u)(t),++q){p=t[q]
o=p.c
n=o/0.9
g=A.bs(o/0.22)
o=p.f
l=p.a
k=p.b
j=p.d
i=p.e
h=n<0.6?1:(1-n)/0.4
r.text.apply(r,[o,l,k,j*g,i,16777215,h])}r.restore()}}
A.bP.prototype={
$1(a){return a.e>=a.f}}
A.bQ.prototype={
$1(a){return a.c>=0.9}}
A.an.prototype={}
A.ao.prototype={}
A.b3.prototype={
F(){var t,s=this
s.Q=450
s.x=-1
s.fx=4
t=new A.an()
t.c=30
s.p4.push(t)
s.k3=0
s.ap()},
ap(){var t,s,r,q,p,o,n,m,l,k,j=this
for(t=j.p4,s=j.R8;r=j.k3,r<j.k1+j.b*1.3;){q=r/2600
if(q<0)p=0
else p=q>1?1:q
r=r+(15+4*j.j())+p*13
j.k3=r
o=new A.an()
o.b=r
r=o.c=12.5+-3.9000000000000004*p
q=r+2
o.a=q+(98-r-q)*j.j()
o.d=j.j()*6
n=j.j()
if(j.k3>120)if(n<0.07)o.r=3
else if(n<0.1+0.34*p)o.r=1
else if(n<0.16+0.6*p)o.r=2
t.push(o)
if(j.j()<0.42){m=1+Math.min(2,B.a.i(j.j()*3))
for(l=0;l<m;++l){k=new A.ao()
k.a=o.a
k.b=o.b+11+l*7
s.push(k)}}else if(j.k3>260&&j.j()<0.06){k=new A.ao()
k.c=1
k.a=14+72*j.j()
k.b=o.b+12
s.push(k)}}},
K(a,b){this.id=a},
X(a,b){this.id=a},
G(a){var t,s,r,q,p,o,n,m,l,k,j,i=this,h=i.fr,g=i.id
if(g<5)g=5
else if(g>95)g=95
g=h+(g-h)*Math.min(1,a*11)
i.fr=g
t=i.go
g=(g-h)/a/90
if(g<-1)g=-1
else if(g>1)g=1
i.go=t+(g-t)*Math.min(1,a*10)
t=a*4
i.ok=Math.max(0,i.ok-t)
i.p1=Math.max(0,i.p1-a)
s=i.fx
g=i.k4
if(g>0){g-=a
i.k4=g
i.fy=125
if(g<=0){i.fy=85
g=85}else g=125}else g=i.fy=i.fy-125*a
i.fx=s+g*a
for(g=i.p4,r=g.length,q=a*3,p=i.cx,o=0;o<g.length;g.length===r||(0,A.u)(g),++o){n=g[o]
n.e=Math.max(0,n.e-t)
if(n.r===1)n.a=50+Math.sin(i.ay*0.9+n.d)*(48-n.c-1)
if(n.w&&n.r===2)n.f=Math.min(1,n.f+q)
m=!1
if(i.fy<0){l=n.b
if(s>=l)if(i.fx<=l){m=i.fr-n.a
if(m<0)m=-m
m=m<n.c+4&&n.f===0}}if(m){i.fx=n.b
n.e=1
n.w=!0
i.ok=1
if(n.r===3){i.fy=172
i.p1=1
p.push(B.l)
m=n.a
l=n.b
i.k(m,i.b-i.d-12-(l-i.k1),16766044,14,60,1)}else{i.fy=96
p.push(B.t)
m=i.fr
l=n.b
i.k(m,i.b-i.d-12-(l-i.k1),16777215,5,26,0)}}}for(t=i.R8,r=t.length,q=a*6,o=0;o<t.length;t.length===r||(0,A.u)(t),++o){k=t[o]
m=k.c===0
l=!1
if(m)if(i.k4>0){l=k.b-i.fx
l=(l<0?-l:l)<30}if(l){l=k.a
k.a=l+(i.fr-l)*q}l=!1
if(!k.d){j=k.a-i.fr
if((j<0?-j:j)<9){l=k.b-i.fx-8
l=(l<0?-l:l)<10}}if(l){k.d=!0
if(m){++i.p2
m=k.a
l=k.b
i.t(m,i.b-i.d-12-(l-i.k1),"+3",2774726,5)
l=k.a
m=k.b
i.k(l,i.b-i.d-12-(m-i.k1),5882879,6,30,2)
p.push(B.m)}else{i.p1=i.k4=1.7
p.push(B.l)
m=k.a
l=k.b
i.Z(m,i.b-i.d-12-(l-i.k1),16777215,12)}}}r=i.k2
q=i.fx
r=i.k2=Math.max(r,q)
if(r>60){m=i.k1
r/=6000
if(r<0)r=0
else if(r>1)r=1
i.k1=m+(3+24*r)*a}i.k1=Math.max(i.k1,q-i.b*0.42)
B.c.L(t,new A.bG(i))
B.c.L(g,new A.bH(i))
i.ap()
g=B.a.i(i.k2/5)+i.p2*3
i.e=g
t=i.f
if(t>0&&g>t&&i.p3===0){i.p1=i.p3=1
p.push(B.f)
i.k(i.fr,i.U(i.fx),16766044,26,80,1)}if(i.fx<i.k1-12){p.push(B.e)
i.N()}},
U(a){return this.b-this.d-12-(a-this.k1)},
C(a){var t,s,r,q,p,o,n,m=this
m.b3(a)
m.R(a)
for(t=m.p4,s=t.length,r=0;r<t.length;t.length===s||(0,A.u)(t),++r)m.b2(a,t[r])
for(t=m.R8,s=t.length,r=0;r<t.length;t.length===s||(0,A.u)(t),++r){q=t[r]
p=q.b
o=m.b-m.d-12-(p-m.k1)+Math.sin(m.ay*3+q.a)*0.8
p=q.c
n=q.a
if(p===0)A.br(a,n,o,3,3651327)
else{A.d7(a,n,o,7,m.ay)
A.P(a,q.a,o,3.2,m.ay,16766044,1)}}o=m.U(m.fx)+m.ok
t=a.a
t.save()
t.move(m.fr,o)
t.turn(m.go*0.22)
if(m.at)s=B.h
else s=m.fy>20||m.p1>0?B.w:B.n
A.a(t,"pet",[0,0,25,s.a,m.ay,!0])
t.restore()
if(m.k4>0)A.d7(a,m.fr,o-11,17,m.ay)
m.M(a)},
b2(a,b){var t,s,r,q,p,o=this.U(b.b)
if(o<-20||o>this.b+20)return
t=a.a
t.save()
t.move(b.a,o+3+b.e*2)
s=b.e
t.zoom(1+s*0.08,1-s*0.18)
t.fade(1-b.f)
s=b.r
if(s===3){r=[16740223,16764741,6279786,5093631,10189823]
for(q=0;q<5;++q){s=b.c
t.arc.apply(t,[0,1,s*(0.92-0.13*q),3.141592653589793,3.141592653589793,s*0.14,r[q],1])}A.q(a,0,1.5,b.c,16777215,15981055,1)}else if(s===2){A.q(a,0,0,b.c,14537727,11970032,0.85)
s=-b.c
A.a(t,"line",[s*0.3,-1.6,s*0.1,0.6,0.6,9337048,1])
s=b.c
A.a(t,"line",[-s*0.1,0.6,s*0.12,-1,0.6,9337048,1])}else{p=b.c
if(s===1){A.q(a,0,0,p,16770723,16234837,1)
s=b.c
A.N(a,0,-s*0.1,s*0.42,0,this.ay+b.d)}else A.q(a,0,0,p,16777215,12836090,1)}t.restore()},
b3(a2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="disc",a=[6141951,8289256,2568303,921651],a0=[14545919,16762275,8020935,3811960],a1=c.k1/620
if(a1<0)t=0
else t=a1>2.999?2.999:a1
s=B.a.i(t)
r=A.eK(t-s)
a1=s+1
q=a2.a
A.a(q,"boxV",[-5,-5,110,c.b+10,0,A.m(a[s],a[a1],r),A.m(a0[s],a0[a1],r),1])
a1=(c.k1-560)/500
if(a1<0)p=0
else p=a1>1?1:a1
if(p>0)for(o=0;o<34;++o){a1=o*37.7
n=B.a.i(a1/100)
m=o*53.3+c.k1*0.12
l=c.b+10
q.disc.apply(q,[a1-100*n,m-l*B.a.i(m/l)-5,0.35+B.b.l(o,3)*0.22,16777215,p*(0.5+0.5*Math.sin(c.ay*2+o))])}k=c.b*0.24+c.k1*0.16
A.a(q,b,[76,k,17,16774064,0.35])
A.a(q,b,[76,k,11,16769658,1])
a1=c.b
j=a1*0.2+(c.k1-1000)*0.14
if(j>-30&&j<a1+30){A.a(q,b,[24,j,12,16052702,1])
A.a(q,b,[20,j-3,2.4,14341822,1])
A.a(q,b,[27,j+4,3.2,14341822,1])}a1=c.b
i=a1*0.2+(c.k1-1900)*0.12
if(i>-30&&i<a1+30){A.a(q,b,[74,i,13,16751222,1])
A.a(q,b,[70,i-3,3,15039576,1])
q.save()
q.move(74,i)
q.turn(-0.35)
q.zoom(1,0.26)
A.a(q,"arc",[0,0,21,-0.35,3.8415926535897933,2.6,16769202,0.9])
q.restore()}for(a1=0.42*(1-p*0.75),o=0;o<6;++o){n=o*61+c.k1*0.35
m=c.b+40
l=B.a.i(n/m)
h=c.ay
g=B.b.l(o,3)
h=o*43+h*(0.6+g*0.3)
A.q(a2,h-130*B.a.i(h/130)-15,n-m*l-20,8+g*3,16777215,15003644,a1)}f=c.U(0)+4
if(f<c.b+40){A.a(q,"oval",[18,f+24,62,26,9162874,1])
A.a(q,"oval",[84,f+25,58,26,7651947,1])}a1=c.f
e=c.U(a1*5)
if(a1>20&&e>0&&e<c.b){for(d=2;d<98;){q.line.apply(q,[d,e,d+3,e,0.7,16766044,0.9])
d+=6}A.P(a2,5,e-5,3,0,16766044,1)
A.a(q,"text",[""+c.f,14,e-4.6,4.6,16777215,5983160,1])}}}
A.bG.prototype={
$1(a){return a.d||a.b<this.a.k1-20}}
A.bH.prototype={
$1(a){return a.b<this.a.k1-20||a.f>=1}}
A.ap.prototype={
F(){var t=this
t.Q=42
t.y=t.z=45
t.ak()},
ak(){var t,s,r,q,p,o,n=this,m=Math.min(9,B.b.A(n.id,3)),l=n.j()
if(m>1&&l<0.34){n.fy=2
t=Math.min(8,2+m)
n.fr=2+n.E(t)
t=2+n.E(t)
n.fx=t
t=n.go=n.fr*t}else{t=8+m*6
if(l<0.66){n.fy=0
n.fr=1+n.E(t)
t=1+n.E(8+m*5)
n.fx=t
t=n.fr+t
n.go=t}else{n.fy=1
t=3+n.E(t)
n.fr=t
t=1+n.E(t-1)
n.fx=t
t=n.fr-t
n.go=t}}n.p2=A.b([t],u.t)
while(n.p2.length<4){t=n.go
s=n.fy===2?13:9
s=Math.min(s-1,B.a.i(n.j()*s))
r=n.fy===2?6:4
q=t+s-r
if(q>=0&&!B.c.aT(n.p2,q))n.p2.push(q)}p=n.E(4)
t=n.p2
o=t[p]
s=n.go
t[p]=s
t[0]=p===0?s:o
n.p3=A.b([!1,!1,!1,!1],u.u)
n.k1=-1
n.k2=n.ay},
a1(a){var t=B.b.l(a,2)===0?28:72
return t+Math.sin(this.ay*1.3+a*1.7)*1.8},
a2(a){var t=this,s=t.b,r=t.d,q=t.c+46,p=a<2?0.27:0.76
return q+(s-r-34-q)*p+Math.sin(t.ay*1.7+a*2.1)*1.6},
B(){return Math.min(19,(this.b-this.d-34-(this.c+46))*0.23)},
K(a,b){var t,s,r,q,p,o,n,m=this
if(m.k3>0||m.at)return
for(t=m.cx,s=0;s<4;++s){r=a-m.a1(s)
q=b-m.a2(s)
if(!m.p3[s]&&m.k1<0&&r*r+q*q<m.B()*m.B()*1.35){p=m.a1(s)
o=m.a2(s)
if(m.p2[s]===m.go){m.k1=s
m.p1=!0;++m.id
n=Math.min(3,1+B.b.A(++m.r,4))
m.e+=n
m.ok=0.7
m.k3=0.42
m.t(p,o-4,"+"+A.e(n),692059,9+n)
m.k(p,o,[16740247,3647487,16758062,3131786][s],16,62,0)
m.k(p,o,16766044,8,50,1)
m.Z(p,o,16777215,m.B())
t.push(B.f)}else{m.p3[s]=!0
m.r=0
m.k4=0.6
m.y=Math.max(0.05,m.y-2)
if(!m.CW)m.ch=Math.max(m.ch,1)
m.t(p,o-4,"\u22122 \u23f1",14693726,8)
m.k(p,o,12174294,12,46,0)
t.push(B.e)}}}},
T(){var t,s,r=this,q=A.b([],u.H)
for(t=0;t<4;++t)if(!r.p3[t]){s=new A.af()
s.a=r.a1(t)-r.B()
s.b=r.a2(t)-r.B()
s.c=r.B()*2
s.d=r.B()*2
s.e=""+r.p2[t]
q.push(s)}return q},
G(a){var t,s=this
s.k4=Math.max(0,s.k4-a)
s.ok=Math.max(0,s.ok-a)
t=s.k3
if(t>0){t-=a
s.k3=t
if(t<=0)s.ak()}},
W(){var t,s=this.fy
if(s===0)t="+"
else t=s===1?"\u2212":"\xd7"
return""+this.fr+" "+t+" "+this.fx},
C(a){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g="oval",f="disc",e=a.a
A.a(e,"boxV",[-5,-5,110,h.b+10,0,11111423,16770033,1])
for(t=0;t<12;++t){s=t*41+7
r=B.a.i(s/100)
q=t*67-h.ay*3
p=h.b+20
o=B.a.i(q/p)
n=B.b.l(t,3)
if(n===0)n="+"
else n=n===1?"\xd7":"\u2212"
e.text.apply(e,[n,s-100*r,q-p*o-10,9+B.b.l(t,4)*2,16777215,-1,0.28])}A.q(a,A.a8(h.ay*1.2+20,140)-20,h.b*0.62,12,16777215,14931455,0.5)
A.a(e,g,[50,h.b+12,84,34,16762332,1])
A.a(e,g,[50,h.b+16,84,34,16756943,1])
h.R(a)
m=A.bs((h.ay-h.k2)/0.28)
e.save()
s=h.k4>0?Math.sin(h.ay*60)*1.5:0
e.move(50+s,h.c+24)
s=0.86+0.14*m
e.zoom(s,s)
A.a(e,f,[-28,3,13,14207999,1])
A.a(e,f,[28,3,13,14207999,1])
A.a(e,f,[-12,-5,16,14207999,1])
A.a(e,f,[13,-5,17,14207999,1])
A.a(e,"box",[-40,-2,80,18,9,14207999,1])
A.a(e,f,[-28,1,13,16777215,1])
A.a(e,f,[28,1,13,16777215,1])
A.a(e,f,[-12,-7,16,16777215,1])
A.a(e,f,[13,-7,17,16777215,1])
A.a(e,"box",[-40,-4,80,18,9,16777215,1])
s=h.k3>0&&h.p1?h.W()+" = "+h.go:h.W()
r=h.k3>0
q=r?13:17
A.a(e,"text",[s,0,1,q,r?692059:3877731,-1,1])
e.restore()
for(s=u.n,t=0;t<4;++t){if(!h.p3[t])r=!(h.k1===t&&h.k3>0)
else r=!1
if(r){l=A.bs((h.ay-h.k2-t*0.05)/0.32)
e.save()
e.move(h.a1(t),h.a2(t)+(1-l)*30)
r=Math.max(0.01,l)
e.zoom(r,r)
r=h.k3
r=r>0?r/0.42:1
e.fade(r)
r=h.B()
q=[16740247,3647487,16758062,3131786][t]
e.line.apply(e,[0,r,Math.sin(h.ay*2+t)*2,r*1.62,0.7,16777215,0.9])
p=-r
o=r*1.16
o=A.b([0,r*0.92,p*0.14,o,r*0.14,o],s)
n=A.m(q,0,0.2)
e.poly(A.n(o),n,1)
e.disc.apply(e,[0,0,r,A.m(q,2101312,0.2),1])
e.discR.apply(e,[0,0,r*0.97,A.m(q,16777215,0.5),q,1])
e.oval.apply(e,[p*0.4,p*0.54,r*0.22,r*0.13,16777215,0.85])
e.arc.apply(e,[0,0,r*0.82,0.5,1.1,r*0.08,16777215,0.35])
e.text.apply(e,[""+h.p2[t],0,0,h.B()*0.86,16777215,A.m([16740247,3647487,16758062,3131786][t],2101312,0.42),1])
e.restore()}}k=h.b-h.d-3
A.a(e,g,[50,k,14,2.6,12872339,0.35])
if(h.at||h.k4>0)s=B.h
else s=h.ok>0?B.i:B.u
A.a(e,"pet",[50,k,29,s.a,h.ay,!0])
j=Math.min(8,h.r)
for(e=k-9,t=0;t<j;++t){i=B.b.l(t,2)===0?-1:1
s=B.b.A(t,2)
A.P(a,50+i*(20+s*8),e-s*1.6+Math.sin(h.ay*5+t)*0.8,3,0,16763196,1)}h.M(a)}}
A.b6.prototype={}
A.b7.prototype={
F(){var t=this
t.Q=420
t.x=1
t.w=3
t.am()},
am(){var t,s,r,q,p,o,n,m,l,k,j=this,i=[3,4,6,8,10][Math.min(4,j.x-1)],h=A.b([],u.t)
for(t=0;t<20;++t)h.push(t)
for(t=19;t>0;--t){s=t+1
s=Math.min(s-1,B.a.i(j.j()*s))
r=h[t]
h[t]=h[s]
h[s]=r}j.p3=A.b([],u.a)
for(s=i*2,t=0;t<s;++t){q=new A.b6()
q.a=h[B.b.A(t,2)]
j.p3.push(q)}for(t=s-1;t>0;--t){p=t+1
p=Math.min(p-1,B.a.i(j.j()*p))
o=j.p3
n=o[t]
r=n.a
p=o[p]
n.a=p.a
p.a=r}m=j.go=2
for(l=0;m<5;++m){k=j.O(m)
if(k>l&&B.b.l(s,m)===0){j.go=m
l=k}}j.k1=j.id=-1
j.k3=1.3+0.12*i
j.k4=j.ay},
aw(){return this.b-this.d-34-(this.c+5)},
O(a){var t=B.b.a0(this.p3.length+a-1,a)
return Math.min(30,Math.min((92-3*(a-1))/a,(this.aw()-3*(t-1))/t/1.18))},
H(a){var t=this.O(this.go),s=this.go
return 50-(s*t+(s-1)*3)/2+B.b.l(a,s)*(t+3)+t/2},
I(a){var t=this,s=t.O(t.go)*1.18,r=t.p3.length,q=t.go,p=B.b.a0(r+q-1,q)
return t.c+5+(t.aw()-(p*s+(p-1)*3))/2+B.b.a0(a,q)*(s+3)+s/2},
K(a,b){var t,s,r,q,p,o=this
if(o.at||o.p2>0)return
t=o.O(o.go)/2+1.2
s=o.p3.length
for(r=t*1.18,q=0;q<s;++q){p=a-o.H(q)
if((p<0?-p:p)<t){p=b-o.I(q)
p=(p<0?-p:p)<r}else p=!1
if(p){o.bf(q)
return}}},
bf(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=16766044
if(g.k3>0){g.k3=0
return}if(g.k1>=0)g.ad()
t=g.p3[a]
if(t.b||t.c)return
t.b=!0
s=g.cx
s.push(B.j)
r=g.id
if(r<0){g.id=a
return}g.k1=a
q=g.p3
p=q[r]
o=t.a
n=p.a
if(o===n){p.d=t.d=p.c=t.c=!0
m=10+Math.min(6,++g.r-1)*5
g.e+=m
g.p1=0.8
g.t((g.H(r)+g.H(a))/2,(g.I(g.id)+g.I(a))/2,"+"+A.e(m),692059,9)
g.k(g.H(g.id),g.I(g.id),f,10,50,1)
g.k(g.H(a),g.I(a),f,10,50,1)
s.push(B.f)
g.k1=g.id=-1
for(r=g.p3,q=r.length,l=!0,k=0;k<q;++k)if(!r[k].c)l=!1
if(l){g.p2=1
g.e+=20
g.p1=1.6
g.k(50,g.b*0.4,16744368,22,80,0)
g.k(50,g.b*0.4,f,22,95,1)
s.push(B.k)}return}j=t.d
i=q.length
for(h=0;h<i;++h){if(h!==r){o=q[h]
o=o.a===n&&o.d}else o=!1
if(o)j=!0}p.d=t.d=!0
g.r=0
g.k2=0.75
p.r=t.r=0.4
if(j){--g.w
g.ok=0.8
g.a3(1)
s.push(B.e)
if(g.w<=0){g.w=0
g.N()}}},
ad(){var t,s=this,r=s.k1
if(r>=0){t=s.p3
t[s.id].b=!1
t[r].b=!1}s.k1=s.id=-1
s.k2=0},
G(a){var t,s,r,q,p,o,n,m=this
m.ok=Math.max(0,m.ok-a)
m.p1=Math.max(0,m.p1-a)
m.k3=Math.max(0,m.k3-a)
t=m.k2
if(t>0){t-=a
m.k2=t
if(t<=0)m.ad()}for(t=m.p3,s=t.length,r=a*5,q=0;q<s;++q){p=t[q]
o=p.b||p.c||m.k3>0?1:0
n=p.e
p.e=n<o?Math.min(o,n+r):Math.max(o,n-r)
p.r=Math.max(0,p.r-a)
if(p.c)p.f+=a}t=m.p2
if(t>0){t-=a
m.p2=t
if(t<=0){++m.x
m.w=Math.min(5,m.w+1)
m.am()}}},
T(){var t,s,r,q,p,o=this,n=A.b([],u.H),m=o.p3.length
for(t=o.fx,s=0;s<m;++s){r=o.p3[s]
if(!r.c){q=new A.af()
p=o.O(o.go)
q.a=o.H(s)-p/2
q.b=o.I(s)-p*0.59
q.c=p
q.d=p*1.18
q.e=r.b||o.k3>0?t[r.a]:""
n.push(q)}}return n},
C(a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=this,a4="oval",a5=a6.a
A.a(a5,"boxV",[-5,-5,110,a3.b+10,0,5752808,15137775,1])
for(t=0;t<9;++t){s=t*47+12
r=B.a.i(s/100)
q=t*71-a3.ay*4
p=a3.b+24
A.a6(a6,s-100*r,q-p*B.a.i(q/p)-12,2.4+B.b.l(t,3),16777215,0.22)}A.a(a5,a4,[50,a3.b+10,84,32,10805428,1])
A.a(a5,a4,[50,a3.b+15,84,32,8835743,1])
a3.R(a6)
o=a3.p3.length
for(s=a3.fr,t=0;t<o;++t){n=a3.p3[t]
m=a3.O(a3.go)
l=m*1.18
k=A.bs((a3.ay-a3.k4-t*0.03)/0.3)
r=n.e
if(r<0)j=0
else j=r>1?1:r
i=Math.cos(j*j*(3-2*j)*3.141592653589793)
h=i<0
r=Math.sin(n.e*3.141592653589793)
if(n.c){q=n.f/0.35
if(q<0)q=0
else if(q>1)q=1
g=1+0.12*Math.sin(q*3.141592653589793)}else g=1
a5.save()
a5.move(a3.H(t)+Math.sin(n.r*50)*n.r*4,a3.I(t)-r*m*0.12)
r=Math.max(0.01,k)*g
q=h?-i:i
a5.zoom(r*Math.max(0.04,q),r)
r=-m
q=r/2
p=-l
f=p/2
e=m*0.18
a5.box.apply(a5,[q,f+1.6,m,l,e,1399672,0.28])
d=q+1
c=f+1
b=m-2
a=l-2
a0=m*0.15
if(h){a5.box.apply(a5,[q,f,m,l,e,16777215,1])
r=n.c
q=r?14941162:16775142
a5.boxV.apply(a5,[d,c,b,a,a0,q,r?12579024:16770754,1])
a1=s[n.a].split(":")
a5.product.apply(a5,[a1[0],a1[1],0,0,m*0.78])
if(n.c){r=p*0.38
a5.disc.apply(a5,[m*0.36,r,m*0.13,1091689,1])
q=m*0.345
f=p*0.345
e=m*0.035
a5.line.apply(a5,[m*0.3,r,q,f,e,16777215,1])
a5.line.apply(a5,[q,f,m*0.42,p*0.42,e,16777215,1])}}else{a5.box.apply(a5,[q,f,m,l,e,16777215,1])
a5.boxV.apply(a5,[d,c,b,a,a0,8364799,4942832,1])
q=m*0.03
a5.ring.apply(a5,[0,0,m*0.31,q,16777215,0.35])
A.a6(a6,0,q,m*0.17,16777215,0.95)
A.N(a6,0,m*0.05,a0,2,a3.ay+t)
r*=0.32
p*=0.35
a0=m*0.035
a5.disc.apply(a5,[r,p,a0,16777215,0.6])
q=m*0.32
a5.disc.apply(a5,[q,p,a0,16777215,0.6])
p=l*0.35
a5.disc.apply(a5,[r,p,a0,16777215,0.6])
a5.disc.apply(a5,[q,p,a0,16777215,0.6])}a5.restore()}a2=a3.b-a3.d-3
A.a(a5,a4,[50,a2,14,2.6,4165475,0.35])
if(a3.at||a3.ok>0)s=B.h
else s=a3.p1>0?B.i:B.u
A.a(a5,"pet",[50,a2,29,s.a,a3.ay,!0])
a3.M(a6)}}
A.aq.prototype={}
A.b8.prototype={
F(){var t,s=this
s.Q=2400
t=s.b-s.d-9
s.fy=t
s.go=Math.max(s.c+48,t-118)
s.ok=s.E(2)
s.p1=s.E(3)
s.w=-1},
K(a,b){this.p3=!0
this.id=a},
X(a,b){this.id=a},
av(a,b){var t=this
if(!t.p3)return
t.p3=!1
t.id=a
t.b4()},
b4(){var t,s,r,q,p,o,n=this
if(n.k1>0||n.at)return
t=n.ok
s=B.d[t]
r=new A.aq()
r.Q=t
r.r=s
t=n.id
q=6+s+0.5
p=94-s-0.5
if(t<q)t=q
else if(t>p)t=p
r.a=t+n.Y(-0.15,0.15)
r.b=n.go-9
r.f=30
n.p4.push(r)
n.cx.push(B.j)
n.k1=0.48
n.ok=n.p1
o=n.j()
if(o<0.34)n.p1=0
else if(o<0.64)n.p1=1
else if(o<0.86)n.p1=2
else n.p1=3},
G(a){var t,s,r,q,p,o,n,m,l,k,j,i=this
i.k1=Math.max(0,i.k1-a)
i.k4=Math.max(0,i.k4-a)
t=a/2
i.ae(t)
i.ae(t)
i.bb()
t=i.p4
B.c.L(t,new A.bM())
for(s=t.length,r=a*5,q=a*4,p=!1,o=0;o<s;++o){n=t[o]
m=n.x+=a
l=n.y=Math.min(1,n.y+r)
n.z=Math.max(0,n.z-q)
k=B.d[n.Q]
if(l<0)j=0
else j=l>1?1:l
l=k*(0.78+0.22*(j*j*(3-2*j)))
n.r=l
k=!1
if(m>1.1)if(n.b-l<i.go){m=n.f
m=(m<0?-m:m)<14}else m=k
else m=k
if(m)p=!0}t=i.k2
t=p?t+a:Math.max(0,t-a*2)
i.k2=t
if(t>2.2){i.cx.push(B.e)
i.a3(1.2)
i.N()}if(i.ay-i.k3>1.3)i.r=0},
ae(a3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
for(t=this.p4,s=t.length,r=190*a3,q=0;q<s;++q){p=t[q]
o=p.f+=r
n=p.a
p.c=n
m=p.b
p.d=m
p.a=n+p.e*a3
p.b=m+o*a3
p.at=!1}for(r=s,l=0;l<5;++l){for(k=0;k<s;k=i){j=t[k]
for(i=k+1,h=i;h<s;++h){g=t[h]
f=g.a-j.a
e=g.b-j.b
d=j.r+g.r
c=f*f+e*e
if(c<d*d){b=Math.max(0.01,Math.sqrt(c))
a=(d-b)*0.86
r=j.r
o=g.r
a0=o*o
a1=a0/(r*r+a0)
r=f/b*a
j.a=j.a-r*a1
o=e/b*a
j.b=j.b-o*a1
n=1-a1
g.a=g.a+r*n
g.b=g.b+o*n
g.at=j.at=!0}}}for(r=t.length,q=0;q<r;++q){p=t[q]
o=p.a
n=p.r
m=6+n
if(o<m){p.a=m
p.at=!0
o=m}m=94-n
if(o>m){p.a=m
p.at=!0}o=p.b
n=this.fy-n
if(o>n){p.b=n
p.at=!0}}}for(s=1-2.6*a3,q=0;q<r;++q){p=t[q]
a2=p.f
o=(p.a-p.c)/a3
if(o<-90)o=-90
else if(o>90)o=90
p.e=o
n=(p.b-p.d)/a3
if(n<-60)n=-60
else if(n>160)n=160
p.f=n
if(p.at){o=p.e=o*s
if(a2>55&&n<12)p.z=1
if((o<0?-o:o)<0.6)n=(n<0?-n:n)<0.6
else n=!1
if(n){p.e=0
o=0}}p.w=p.w+o/p.r*a3}},
bb(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=a1.p4,a3=a2.length
for(t=a1.cx,s=0;s<a3;s=q){r=a2[s]
for(q=s+1,p=q;p<a3;++p){o=a2[p]
if(!r.as&&!o.as&&r.Q===o.Q&&r.x>0.06&&o.x>0.06){n=o.a
m=r.a
l=n-m
k=o.b
j=r.b
i=k-j
h=r.Q
g=B.d[h]*2+0.35
if(l*l+i*i<g*g){o.as=r.as=!0
f=a1.ay
e=f-a1.k3<1.3?a1.r+1:1
a1.r=e
a1.k3=f
a1.k4=0.9
d=(m+n)/2
c=(j+k)/2
b=B.x[h]
k=h+1
a=B.b.A(k*(h+2),2)+(e-1)*2
if(h===9){a1.k(d,c,16766044,40,80,1)
if(!a1.CW)a1.ch=Math.max(a1.ch,1.4)
t.push(B.k)
a=200}else{a0=new A.aq()
a0.Q=k
a0.y=0
a0.r=B.d[k]*0.78
a0.a=d
a0.b=c
a0.e=(r.e+o.e)/2
a0.f=Math.min(0,(r.f+o.f)/2)-10
a0.w=r.w
a0.x=0.1
if(a2.length<90)a2.push(a0)
n=a0.Q
if(n>a1.p2){a1.p2=n
if(n>4){a1.k(d,c,16766044,14,60,1)
t.push(B.f)}}n=a0.Q
if(n>5)if(!a1.CW)a1.ch=Math.max(a1.ch,0.3+(n-5)*0.2)}n=A.m(b,16777215,0.25)
m=r.Q
k=B.b.l(m,2)===0?0:2
a1.k(d,c,n,8+m,36+m*4,k)
a1.Z(d,c,b,B.d[r.Q]*1.3)
a1.e+=a
a1.t(d,c-B.d[r.Q],"+"+a,2774726,5+Math.min(4,a1.r))
t.push(B.H)}}}}},
C(a8){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4=this,a5="boxV",a6=16777215,a7="box"
a4.R(a8)
t=a8.a
A.a(t,a5,[-5,-5,110,a4.b+10,0,9425151,15267583,1])
A.a(t,"disc",[82,a4.b*0.2,26,16777215,0.18])
A.a(t,"disc",[82,a4.b*0.2,17,16777215,0.2])
A.q(a8,A.a8(a4.ay*1.1,130)-15,a4.c+10,10,a6,14478332,0.6)
A.q(a8,A.a8(a4.ay*0.7+70,130)-15,a4.c+26,7,a6,14478332,0.5)
A.a(t,"oval",[20,a4.b+6,60,26,12575656,0.75])
A.a(t,"oval",[85,a4.b+8,60,28,10868879,0.85])
s=a4.fy
r=a4.go
q=s-r
A.a(t,a7,[2.6,r-3,94.8,q+8,9,4095208,0.18])
r=q+4.6
A.a(t,a5,[4.4,a4.go-1.5,91.2,r,7.5,16055295,13625599,0.94])
A.a(t,a5,[6,a4.fy-26,88,26,6,13625599,11130111,0.8])
if(!a4.at){p=B.d[a4.ok]
s=a4.id
o=6+p+0.5
n=94-p-0.5
if(!(s<o))o=s>n?n:s
m=a4.fy
for(s=a4.p4,n=s.length,l=p*0.5,k=0;k<s.length;s.length===n||(0,A.u)(s),++k){j=s[k]
i=j.a-o
if(i<0)i=-i
h=j.r
if(i<h+l){g=j.b
f=Math.min(i,h)
m=Math.min(m,g-Math.sqrt(Math.max(0,h*h-f*f)))}}e=a4.go+1
for(s=m-2;e<s;){t.disc.apply(t,[o,e,0.55,4951039,0.35])
e+=3.6}}for(s=a4.p4,n=s.length,k=0;k<s.length;s.length===n||(0,A.u)(s),++k){j=s[k]
d=j.z*0.09
t.save()
t.move(j.a,j.b+j.r*d)
t.zoom(1+d,1-d)
l=j.Q
h=j.r
g=j.w
f=a4.k2>0.2&&j.b-h<a4.go+4?1:0
A.O(a8,l,0,0,h,g,f,a4.ay+j.a)
t.restore()}s=a4.k2
n=s/2.2
if(n<0)c=0
else c=n>1?1:n
b=s>0?0.55+0.45*Math.sin(a4.ay*14):0.3
for(a=8;a<91;){s=a4.go
t.line.apply(t,[a,s,a+2.6,s,0.9,A.m(8365800,16726876,a4.k2>0?1:0),b])
a+=5.2}if(c>0)A.a(t,a5,[4.4,a4.go-1.5,91.2,24,7,16726876,16759238,c*0.35])
s=q*0.42
A.a(t,a7,[8,a4.go+8,2.4,s,1.2,16777215,0.65])
A.a(t,a7,[8,a4.go+12+s,2.4,7,1.2,16777215,0.5])
A.a(t,"frame",[4.4,a4.go-1.5,91.2,r,7.5,1.6,16777215,0.95])
r=a4.id
if(r<14)a0=14
else a0=r>86?86:r
a1=a4.go-21+Math.sin(a4.ay*2.2)*0.6
a2=B.d[a4.ok]
s=a4.id
a3=6+a2+0.5
r=94-a2-0.5
if(!(s<a3))a3=s>r?r:s
if(a4.at)s=B.h
else s=a4.k4>0?B.i:B.n
A.a(t,"pet",[a0,a1,25,s.a,a4.ay,!0])
A.q(a8,a0,a1+6,13,a6,13229818,1)
if(!a4.at){s=a4.ok
r=a4.go
n=Math.sin(a4.ay*2.2)
l=a4.k1
l=l>0?A.bs(1-l/0.48):1
A.O(a8,s,a3,r-9+n*0.6,a2*l,0,0,a4.ay)}A.a(t,a7,[82,a4.c+1,14,14,5,16777215,0.85])
t=a4.p1
A.O(a8,t,89,a4.c+8.4,Math.min(5,B.d[t]*0.62),0,0,a4.ay+1)
a4.M(a8)}}
A.bM.prototype={
$1(a){return a.as}}
A.K.prototype={}
A.bl.prototype={
F(){this.x=1
this.go=17
this.al()},
a_(){var t=(this.RG+this.p2*0.5)/4
if(t<0)t=0
else if(t>1)t=1
return t},
al(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this,a=b.x,a0=b.p3=10+5*a,a1=b.fy+42,a2=6+Math.min(2,B.b.A(a,3))
for(a=u.u,t=b.ry,s=0,r=0;r<a2;++r){q=new A.K(A.b([],a))
q.a=a1
p=4+Math.min(3,B.a.i(b.j()*4))*2+b.x*2
o=Math.max(3,p-3-Math.min(4,B.a.i(b.j()*5)))
n=b.j()
m=Math.min(5,B.a.i(b.j()*6))
l=b.x
k=3+m+l*2
j=1
i=3
h=2
if(n<0.42){if(b.j()<0.35&&s<2){++s
g=2}else{g=p
j=0}if(b.j()<0.3)k=h
else i=2}else if(n<0.86||l<2){if(b.j()<0.6&&s<2){g=b.j()<0.2?3:2
m=B.b.A(a0,2)
l=Math.max(2,a0)
k=Math.max(5,m+Math.min(l-1,B.a.i(b.j()*l)));++s}else{k=o
g=p
j=0}i=0}else{g=4+Math.min(4,B.a.i(b.j()*5))+b.x
k=h
j=2}if(b.j()<0.5){q.e=j
q.f=g
q.r=i
q.w=k}else{q.e=i
q.f=k
q.r=j
q.w=g}t.push(q)
a0=Math.max(1,Math.max(A.cy(q.e,q.f,a0),A.cy(q.r,q.w,a0)))
a1+=22
f=(Math.min(2,B.a.i(b.j()*3))-1)*0.6
if(b.j()<0.45+Math.min(b.x,6)*0.03&&r>0){e=new A.K(A.b([],a))
e.d=2
e.a=a1
e.b=f
t.push(e)
d=new A.K(A.b([],a))
d.d=1
d.a=a1
if(f>0.1)m=-0.55
else if(f<-0.1)m=0.55
else m=b.j()<0.5?-0.68:0.68
d.b=m
d.Q=A.b([!1,!1,!1],a)
t.push(d)
a0+=3}else{d=new A.K(A.b([],a))
d.d=1
d.a=a1-4
d.b=f
d.Q=A.b([!1,!1,!1,!1,!1],a)
t.push(d)
a0+=5}a1+=24}c=new A.K(A.b([],a))
c.d=3
c.a=a1+14
t.push(c)
b.R8=Math.max(20,B.a.i(a0*Math.min(0.8,0.34+0.05*b.x)))},
K(a,b){var t=(a-50)/32
if(t<-0.86)t=-0.86
else if(t>0.86)t=0.86
this.fx=t},
X(a,b){var t=(a-50)/32
if(t<-0.86)t=-0.86
else if(t>0.86)t=0.86
this.fx=t},
aP(){return Math.min(18,6+Math.sqrt(Math.max(0,this.p3))*0.72)},
G(a0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this
a.k1=Math.max(0,a.k1-a0*3.5)
a.k2=Math.max(0,a.k2-a0*2.5)
a.k3=Math.max(0,a.k3-a0)
t=a.fr
a.fr=t+(a.fx-t)*Math.min(1,a0*10)
if(a.k4>=0){a.aG(a0)
return}s=Math.min(38,16.5+a.x*1.6)
t=a.go
t+=(s-t)*Math.min(1,a0*2)
a.go=t
t*=a0
a.fy=a.fy+t
a.id=a.id+t*0.32
for(t=a.ry,r=t.length,q=a.cx,p=0;p<t.length;t.length===r||(0,A.u)(t),++p){o=t[p]
n=o.z
if(n)o.y+=a0
m=o.a-a.fy
l=o.d
if(l===1){k=o.Q.length
for(j=0;j<k;++j){i=m+j*2.6
n=o.Q
l=!1
if(!n[j])if(i<0.8)if(i>-2){l=a.fr-o.b
l=(l<0?-l:l)<0.3}if(l){n[j]=!0;++a.p3;++a.e
a.k1=Math.max(a.k1,0.4)
n=o.b
l=a.b
a.k(50+n*40,l*0.31+l*0.5-6,5882879,4,26,2)
q.push(B.m)}}}else{n=!n
if(n&&l===3&&m<13){o.z=!0
a.k4=0
n=a.p4=a.p3
l=a.R8
h=n>=l
a.rx=h
a.p1=0
l=n/l
a.ok=Math.min(1.12,l)*0.74
a.p2=h?0:l
a.fx=0
q.push(B.t)}else if(n&&l!==3&&m<0.4){o.z=!0
if(l===0){n=a.fr<0
o.x=n?-1:1
g=n?o.e:o.r
f=n?o.f:o.w
e=a.p3
n=Math.min(9999,A.cy(g,f,e))
a.p3=n
d=50+a.fr*40
l=a.b
c=l*0.31+l*0.5-Math.min(18,6+Math.sqrt(Math.max(0,n))*0.72)
a.k1=1
if(a.p3>=e){a.e+=5
a.p2=Math.min(0.5,a.p2+0.06)
a.k3=0.7
a.t(d,c-30,A.cz(g,f),692059,10)
a.k(d,c,5882879,16,60,2)
a.Z(d,c,16777215,12)
q.push(g===1?B.l:B.f)}else{a.k2=1
if(!a.CW)a.ch=Math.max(a.ch,0.8)
a.t(d,c-30,A.cz(g,f),14693726,10)
a.k(d,c,16748453,12,50,0)
q.push(B.e)}}else{n=a.fr
l=n-o.b
if(l<0)l=-l
if(l<o.c+0.12){l=a.p3
b=Math.max(2,B.b.A(l,6))
a.p3=l-b
a.k2=1
if(!a.CW)a.ch=Math.max(a.ch,1)
l=a.b
a.t(50+n*40,l*0.31+l*0.5-34,"\u2212"+A.e(b),14693726,8)
l=a.fr
n=a.b
a.k(50+l*40,n*0.31+n*0.5-4,9067068,12,46,0)
q.push(B.e)}}}}}B.c.L(t,new A.bT(a))
if(a.p3<=0){a.p3=0
a.N()}},
aG(a){var t,s,r,q,p=this,o=p.k4+=a
p.fx=0
o=(o-0.35)/1.1
if(o<0)t=0
else t=o>1?1:o
p.p1=p.ok*t
p.p3=B.a.i(p.p4*(1-t))
if(t>0&&t<1&&B.b.l(B.a.i(p.k4*30),3)===0)p.cx.push(B.j)
o=p.k4
if(o>1.7&&o-a<=1.7){p.e=p.e+p.p4
o=p.cx
if(p.rx){++p.RG
p.k3=1.4
o.push(B.k)
p.a3(0.6)
p.k(50,p.b*0.45,16766044,30,90,1)
p.k(50,p.b*0.45,16744368,20,70,0)
p.t(50,p.b*0.34,"+"+p.p4,692059,13)}else{o.push(B.e)
p.N()}}if(p.rx&&p.k4>2.7){p.k4=-1;++p.x
for(o=p.ry,s=o.length,r=0;r<s;++r){q=o[r]
if(q.d===3)q.a=p.fy-30}p.al()}},
ac(a){var t=this.b
return t*0.31+t*0.5*a},
C(a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=16777215,a3="oval",a4=a1.b*0.31,a5=a6.a
A.a(a5,"boxV",[-5,-5,110,a4+14,0,7127551,15005439,1])
t=a4*0.42
A.a(a5,"disc",[20,t,13,16773544,0.5])
A.a(a5,"disc",[20,t,8.4,16768358,1])
A.q(a6,A.a8(66+a1.ay*0.8,130)-15,a4*0.35,11,a2,14150396,0.95)
A.q(a6,A.a8(118+a1.ay*0.5,130)-15,a4*0.62,8,a2,14150396,0.85)
A.a(a5,a3,[18,a4+6,40,15,10213792,1])
A.a(a5,a3,[80,a4+7,46,18,9097106,1])
A.a(a5,a3,[50,a4+9,34,11,11854764,1])
A.a(a5,"boxV",[-5,a4+2,110,a1.b-a4+8,0,9427337,6274920,1])
a1.R(a6)
for(t=u.n,s=24;s>=-1;--s){r=B.a.i(a1.fy/9)
q=a1.fy
p=(r+s)*9-q
o=18/(18+Math.max(-10,p+9))
n=18/(18+Math.max(-10,p))
m=B.b.l(B.a.i(q/9)+s,2)===0
q=50+-46.4*o
r=a1.b
l=r*0.31
r*=0.5
k=l+r*o
j=50+46.4*o
i=50+46.4*n
r=l+r*n+0.3
l=50+-46.4*n
r=A.b([q,k,j,k,i,r,l,r],t)
k=m?12445183:11459836
a5.poly(A.n(r),k,1)
k=a1.b
r=k*0.31
k*=0.5
h=r+k*o
k=r+k*n+0.3
k=A.b([q,h,50+-43.199999999999996*o,h,50+-43.199999999999996*n,k,l,k],t)
r=m?a2:16752056
a5.poly(A.n(k),r,1)
r=a1.b
k=r*0.31
r*=0.5
q=k+r*o
r=k+r*n+0.3
r=A.b([50+43.199999999999996*o,q,j,q,i,r,50+43.199999999999996*n,r],t)
q=m?a2:16752056
a5.poly(A.n(r),q,1)}for(s=12;s>=0;--s){g=B.a.i(a1.fy/17)+s
f=g*17-a1.fy
if(f>-7){e=18/(18+Math.max(-10,f))
d=B.b.l(g,2)===0?1:-1
t=B.b.l(g,3)
c=50+d*(1.62+0.4*t)*40*e
r=a1.b
b=r*0.31+r*0.5*e
r=7*e
q=2*e
l=4*e
if(t===0){a5.oval.apply(a5,[c,b,r,q,5941335,0.6])
t=b-l
r=6*e
a5.disc.apply(a5,[c,t,r,6142819,1])
a5.disc.apply(a5,[c+5*e,b-2.6*e,4.4*e,7261042,1])
a5.disc.apply(a5,[c-e,b-r,e,16777215,1])
a5.disc.apply(a5,[c+l,t,e,16766044,1])}else{a5.oval.apply(a5,[c,b,r,q,5941335,0.6])
a5.box.apply(a5,[c-1.4*e,b-13*e,2.8*e,13.4*e,1.2*e,11104587,1])
a5.disc.apply(a5,[c,b-19*e,9*e,5025642,1])
a5.disc.apply(a5,[c-2.4*e,b-21*e,6.6*e,7129983,1])
t=1.3*e
a5.disc.apply(a5,[c+3*e,b-17*e,t,16744074,1])
a5.disc.apply(a5,[c-l,b-18*e,t,16744074,1])}}}a5=a1.ry
for(s=a5.length-1;s>=0;--s){t=a5[s]
if(t.a-a1.fy>0.4||t.d===3)a1.ao(a6,t)}a1.b1(a6)
for(t=a5.length,a=0;a<a5.length;a5.length===t||(0,A.u)(a5),++a){a0=a5[a]
if(a0.a-a1.fy<=0.4&&a0.d!==3)a1.ao(a6,a0)}a1.M(a6)
if(a1.x===1&&a1.k4<0)A.d8(a6,a1.b-a1.d-10,a1.ay)},
b1(a){var t,s,r,q,p,o,n,m=this,l=50+m.fr*40,k=m.ac(1),j=m.aP()*(1+0.14*Math.sin(m.k1*3.141592653589793)),i=k-j,h=a.a
A.a(h,"oval",[l,k+1,j*0.95,2.4,2774726,0.22])
if(m.p3>0){A.a(h,"disc",[l,i,j,1933280,1])
t=m.k2
s=t>0?16761551:12446719
t=t>0.4?16744088:3647487
A.a(h,"discR",[l,i,j*0.96,s,t,1])
h.save()
h.move(l,i)
h.turn(m.id)
t=j*0.66
s=j*0.1
A.a(h,"arc",[0,0,t,0,1.3,s,16777215,0.35])
A.a(h,"arc",[0,0,t,2.2,1,s,16777215,0.28])
A.a(h,"arc",[0,0,t,4.2,1.4,s,16777215,0.35])
h.restore()
A.a(h,"oval",[l-j*0.42,i-j*0.5,j*0.24,j*0.14,16777215,0.85])
A.a(h,"text",[""+m.p3,l,i+j*0.06,Math.min(9.5,j*0.86),16777215,1397678,1])}t=m.k4
if(t>=0){t=Math.sin(t*6)
r=(t<0?-t:t)*5}else r=0
h.save()
t=m.p3>0?0:j*1.9
h.move(l,i-j*0.9-r+t)
h.turn((m.fx-m.fr)*0.3)
if(m.at)t=B.h
else if(m.k3>0)t=B.i
else t=m.k4>=0?B.w:B.v
A.a(h,"pet",[0,0,27,t.a,m.ay,!0])
h.restore()
h=m.k4
if(h>0.2&&h<1.6){q=18/(18+Math.max(-10,13))
for(h=50-l,t=36*q*1.5,p=0;p<14;++p){s=m.k4*1.7+p/14
o=s-B.a.i(s/1)
s=Math.sin(p*5)
n=m.b
A.a6(a,l+h*o+s*2*(1-o),i+(n*0.31+n*0.5*q-t-i)*o-Math.sin(o*3.141592653589793)*22,3.2+-1.4000000000000001*o,3647487,0.95)}}},
ao(b5,b6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=this,b0="box",b1="oval",b2="disc",b3="line",b4=b6.a-a9.fy
if(b4>190||b4<-9)return
t=18/(18+Math.max(-10,b4))
s=a9.ac(t)
r=(190-b4)/40
if(r<0)q=0
else q=r>1?1:r
r=b6.d
if(r===0){a9.an(b5,b6,-1,b6.e,b6.f,t,s,q)
a9.an(b5,b6,1,b6.r,b6.w,t,s,q)
r=31*t
p=b6.z?0.3:1
A.a(b5.a,b0,[50-t,s-r,2*t,r,t,16777215,q*p])
r=b6.z?0.3:1
A.P(b5,50,s-32*t,3.4*t,0,16766044,q*r)}else if(r===1)for(o=b6.Q.length-1,r=0.18*q,p=b5.a;o>=0;--o){n=b4+o*2.6
if(!b6.Q[o]&&n>-5){m=18/(18+Math.max(-10,n))
l=b6.b
k=a9.b
p.oval.apply(p,[50+l*40*m,k*0.31+k*0.5*m,2.6*m,0.8*m,2774726,r])
p.save()
p.fade(q)
k=b6.b
l=a9.b
A.br(b5,50+k*40*m,l*0.31+l*0.5*m-(6+Math.sin(a9.ay*5+o)*0.8)*m,3.3*m,3647487)
p.restore()}}else if(r===2){j=50+b6.b*40*t
i=b6.c*40*t
r=b5.a
r.save()
r.fade(q)
h=i*0.62
p=h*1.5
g=s-p
A.a(r,b1,[j,s+0.4*t,i*1.05,i*0.26,2060213,0.28])
l=j-i
k=i*2
f=h*0.34
A.a(r,b0,[l,g+h*0.16,k,p,f,14256658,1])
A.a(r,"boxV",[l,g,k,h*1.42,f,16769658,16761404,1])
A.a(r,b2,[j-i*0.76,g+h*0.3,h*0.13,15311142,1])
f=h*0.1
A.a(r,b2,[j-i*0.66,g+h*1.12,f,15311142,1])
A.a(r,b2,[j+i*0.72,g+h*0.42,f,15311142,1])
A.a(r,b2,[j+i*0.78,g+h*1.06,h*0.14,15311142,1])
A.a(r,b2,[j+i*0.44,g+h*0.2,h*0.08,15311142,1])
A.N(b5,j,g+h*0.74,h*0.8,1,a9.ay)
r.restore()}else{if(a9.rx&&a9.k4>2.2){r=(2.7-a9.k4)/0.5
if(r<0)e=0
else{if(r>1)r=1
e=r}}else e=1
d=24*t
c=17*t
b=52*t
r=b5.a
r.save()
r.fade(q*e)
A.a(r,b1,[50,s+t,c*1.5,4*t,2774726,0.2])
p=50-d
l=s-b
k=50+d
f=50+c
a=50-c
a0=u.n
r.poly(A.n(A.b([p,l,k,l,f,s,a,s],a0)),16777215,0.55)
a1=a9.p1
if(a1>0){a2=Math.min(0.97,a1)
a1=1.6*t
a3=c+(d-c)*a2-a1
a4=b*a2
a5=s-a4
a6=s-a1
r.poly(A.n(A.b([50-a3,a5,50+a3,a5,f-a1,a6,a+a1,a6],a0)),3647487,1)
A.a(r,b1,[50,a5,a3,2.4*t,9360639,1])
a0=a9.rx?0:1
A.N(b5,50,s-a4*0.5,13*t,a0,a9.ay)}a7=s-b*0.74
a8=c+(d-c)*0.74
A.a(r,b3,[50-a8,a7,50+a8,a7,1.3*t,16735882,1])
a0=2.2*t
A.a(r,b3,[p,l,a,s,a0,16777215,1])
A.a(r,b3,[k,l,f,s,a0,16777215,1])
A.a(r,b3,[a,s,f,s,2.8*t,16777215,1])
f=3*t
A.a(r,b0,[50-d*0.72,s-b*0.86,f,b*0.5,1.5*t,16777215,0.8])
a=6*t
A.a(r,b0,[k+f,a7-a,27*t,12*t,a,16735882,1])
A.a(r,"text",[""+a9.R8,k+16.5*t,a7,8*t,16777215,-1,1])
r.restore()}},
an(a,b,c,d,e,f,g,a0){var t,s,r,q,p,o,n,m,l,k,j,i,h
if(d<2)t=d===1?8150271:1489015
else t=16008044
s=A.m(t,16777215,0.45)
if(b.z){r=c*b.x>0
q=b.y
p=1-q*4
if(p<0)p=0
else if(p>1)p=1
o=p*(r?1:0.35)
n=r?1+q*1.6:1}else{o=a0
n=1}m=37*f
l=27*f
q=a.a
q.save()
q.move(50+c*21.5*f,g-l/2)
q.zoom(n,n)
q.fade(o)
p=-m/2
k=-l/2
j=5*f
A.a(q,"box",[p,k,m,l,j,t,0.35])
i=1.4*f
h=2.8*f
A.a(q,"boxV",[p+i,k+i,m-h,l-h,4*f,s,t,0.86])
A.a(q,"box",[p+3*f,k+2.6*f,m-6*f,j,2.5*f,16777215,0.28])
A.a(q,"frame",[p,k,m,l,j,1.6*f,16777215,1])
A.a(q,"text",[A.cz(d,e),0,f,13*f,16777215,A.m(t,1052736,0.4),1])
q.restore()}}
A.bT.prototype={
$1(a){return a.a<this.a.fy-14}}
A.aP.prototype={
aY(a,b,c,d,e,f,g){var t,s
A:{if("merge"===a){t=new A.b8(A.b([],u.h),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}if("run"===a){t=new A.bl(A.b([],u.e),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}if("jump"===a){t=new A.b3(A.b([],u.k),A.b([],u.B),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}if("catch"===a){t=new A.aU(A.b([],u.C),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}if("math"===a){t=new A.ap(A.b([],u.t),A.b([],u.u),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}t=u.s
t=new A.b7(A.b(["hat:hat_strawberry","hat:hat_frog","hat:hat_crown","hat:hat_wizard","hat:hat_party","hat:hat_cowboy","hat:hat_pirate","hat:hat_viking","hat:hat_chef","hat:hat_flower","hat:hat_bunny","hat:hat_headphones","glasses:glasses_heart","glasses:glasses_star","collar:collar_bow","collar:collar_bell","collar:collar_medal","shirt:top_dino","shirt:top_rainbow","shirt:top_tutu"],t),A.b(["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20"],t),A.b([],u.a),A.b([],u.d),A.b([],u.z),A.b([],u.c))
break A}t.CW=f
t.f=e
t.c=b
t.d=c
t.b=d
t.dx=g&2147483647|1
t.F()
s=this.a
if(s.length===0)s.push(t)
else s[0]=t
return 0},
a9(a){var t,s,r=this.a[0]
r.a9(a)
t=r.cx
if(t.length===0)return""
s=new A.R(t,new A.bv(),A.aK(t).u("R<1,t>")).bn(0).ab(0,",")
B.c.aQ(t)
return s},
C(a){return this.a[0].C(new A.aY(a))},
b_(a,b){return this.a[0].K(a,b)},
bd(a,b){return this.a[0].X(a,b)},
bq(a,b){return this.a[0].av(a,b)},
aC(){return this.a[0].e},
aS(){return this.a[0].r},
b9(){return this.a[0].w},
b7(){return this.a[0].x},
bm(){return this.a[0].y},
a_(){return this.a[0].a_()},
bh(){return this.a[0].as},
T(){var t=this.a[0].T()
return new A.R(t,new A.bw(),A.aK(t).u("R<1,t>")).ab(0,"|")},
W(){var t=this.a[0]
return t instanceof A.ap?t.W():""},
aW(a,b,c,d){return A.eJ(new A.aY(a),b,c,d)}}
A.bv.prototype={
$1(a){return a.b}}
A.bw.prototype={
$1(a){return A.e(a.a+a.c/2)+","+A.e(a.b+a.d/2)+","+a.e}}
A.ce.prototype={
$0(){return this.a.a}}
A.cf.prototype={
$0(){var t,s,r,q="Attempting to rewrap a JS function.",p=new A.aP(A.b([],u.q)),o=v.G,n=A.aL(o.Object),m=A.aL(n.create.apply(n,[null]))
n=p.gaX()
if(typeof n=="function")A.ch(A.aa(q))
t=function(a,b,c){return function(){return a(b,Array.prototype.slice.call(arguments,0,Math.min(arguments.length,c)))}}(A.eg,n,7)
s=$.aO()
t[s]=n
m.create=t
m.advance=A.d0(p.gaN())
m.draw=A.d0(p.gb0())
m.down=A.cq(p.gaZ())
m.move=A.cq(p.gbc())
m.up=A.cq(p.gbp())
m.score=A.C(p.gaB())
m.combo=A.C(p.gaR())
m.lives=A.C(p.gb8())
m.level=A.C(p.gb6())
m.timeLeft=A.C(p.gbl())
m.share=A.C(p.gaD())
m.over=A.C(p.gbg())
m.spots=A.C(p.gaE())
m.asked=A.C(p.gaO())
n=p.gaV()
if(typeof n=="function")A.ch(A.aa(q))
t=function(a,b){return function(c,d,e,f){return a(b,c,d,e,f,arguments.length)}}(A.ef,n)
t[s]=n
m.cover=t
n=A.aL(o.Object)
r=A.aL(n.create.apply(n,[null]))
r.get=A.C(new A.ce(p))
o=A.aL(o.Object)
o.defineProperty.apply(o,[m,"_g",r])
return m}};(function aliases(){var t=J.H.prototype
t.aH=t.h})();(function installTearOffs(){var t=hunkHelpers.installInstanceTearOff,s=hunkHelpers._instance_1u,r=hunkHelpers._instance_2u,q=hunkHelpers._instance_0u
var p
t(p=A.aP.prototype,"gaX",0,7,null,["$7"],["aY"],4,0,0)
s(p,"gaN","a9",5)
s(p,"gb0","C",6)
r(p,"gaZ","b_",1)
r(p,"gbc","bd",1)
r(p,"gbp","bq",1)
q(p,"gaB","aC",0)
q(p,"gaR","aS",0)
q(p,"gb8","b9",0)
q(p,"gb6","b7",0)
q(p,"gbl","bm",2)
q(p,"gaD","a_",2)
q(p,"gbg","bh",7)
q(p,"gaE","T",3)
q(p,"gaO","W",3)
t(p,"gaV",0,4,null,["$4"],["aW"],8,0,0)})();(function inheritance(){var t=hunkHelpers.mixin,s=hunkHelpers.inherit,r=hunkHelpers.inheritMany
s(A.p,null)
r(A.p,[A.ck,J.b_,A.aw,J.aR,A.bC,A.Y,A.a_,A.ad,A.a2,A.b5,A.aV,A.bE,A.Q,A.c3,A.b4,A.bJ,A.z,A.bo,A.c4,A.ax,A.c2,A.a3,A.l,A.bq,A.c_,A.av,A.ay,A.aY,A.aT,A.A,A.ae,A.aZ,A.af,A.an,A.ao,A.b6,A.aq,A.K,A.aP])
r(J.b_,[J.b1,J.ah,J.ak,J.aj,J.al,J.ai,J.Z])
r(J.ak,[J.H,J.h,A.a0,A.at])
r(J.H,[J.bi,J.az,J.G])
s(J.b0,A.aw)
s(J.bF,J.h)
r(J.ai,[J.ag,J.b2])
r(A.bC,[A.bI,A.bU,A.c0,A.bx,A.bY,A.aQ,A.bN,A.bn,A.bZ,A.bB])
s(A.ac,A.Y)
s(A.I,A.ac)
s(A.R,A.I)
s(A.aJ,A.b5)
s(A.bm,A.aJ)
s(A.aW,A.bm)
s(A.aX,A.aV)
r(A.Q,[A.bA,A.bz,A.bX,A.ca,A.cc,A.by,A.bP,A.bQ,A.bG,A.bH,A.bM,A.bT,A.bv,A.bw])
r(A.bA,[A.bR,A.cb,A.bL,A.bO])
r(A.bX,[A.bV,A.ab])
s(A.am,A.b4)
r(A.at,[A.b9,A.a1])
r(A.a1,[A.aB,A.aD])
s(A.aC,A.aB)
s(A.ar,A.aC)
s(A.aE,A.aD)
s(A.as,A.aE)
r(A.ar,[A.ba,A.bb])
r(A.as,[A.bc,A.bd,A.be,A.bf,A.bg,A.au,A.bh])
s(A.bp,A.c0)
s(A.aF,A.ax)
s(A.aA,A.aF)
r(A.aQ,[A.bS,A.bD])
r(A.c_,[A.F,A.y])
r(A.A,[A.aU,A.b3,A.ap,A.b7,A.b8,A.bl])
r(A.bz,[A.ce,A.cf])
t(A.aB,A.l)
t(A.aC,A.ad)
t(A.aD,A.l)
t(A.aE,A.ad)
t(A.aJ,A.bq)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{c:"int",d:"double",db:"num",t:"String",M:"bool",av:"Null",j:"List",p:"Object",f3:"Map",k:"JSObject"},mangledNames:{},types:["c()","~(d,d)","d()","t()","c(t,d,d,d,c,M,c)","t(d)","~(k)","M()","~(k,t,d,d)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti")}
A.dW(v.typeUniverse,JSON.parse('{"bi":"H","az":"H","G":"H","f4":"a0","b1":{"M":[],"f":[]},"ah":{"f":[]},"ak":{"k":[]},"H":{"k":[]},"h":{"j":["1"],"k":[]},"b0":{"aw":[]},"bF":{"h":["1"],"j":["1"],"k":[]},"ai":{"d":[]},"ag":{"d":[],"c":[],"f":[]},"b2":{"d":[],"f":[]},"Z":{"t":[],"f":[]},"ac":{"Y":["1"]},"I":{"Y":["1"]},"R":{"I":["2"],"Y":["2"],"I.E":"2"},"a2":{"bW":[]},"am":{"b4":["1","2"]},"a0":{"k":[],"f":[]},"at":{"k":[]},"b9":{"k":[],"f":[]},"a1":{"v":["1"],"k":[]},"ar":{"l":["d"],"j":["d"],"v":["d"],"k":[]},"as":{"l":["c"],"j":["c"],"v":["c"],"k":[]},"ba":{"l":["d"],"j":["d"],"v":["d"],"k":[],"f":[],"l.E":"d"},"bb":{"l":["d"],"j":["d"],"v":["d"],"k":[],"f":[],"l.E":"d"},"bc":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"bd":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"be":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"bf":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"bg":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"au":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"bh":{"l":["c"],"j":["c"],"v":["c"],"k":[],"f":[],"l.E":"c"},"aA":{"ax":["1"]},"aF":{"ax":["1"]},"aU":{"A":[]},"b3":{"A":[]},"ap":{"A":[]},"b7":{"A":[]},"b8":{"A":[]},"bl":{"A":[]},"dw":{"j":["c"]},"dI":{"j":["c"]},"dH":{"j":["c"]},"du":{"j":["c"]},"dF":{"j":["c"]},"dv":{"j":["c"]},"dG":{"j":["c"]},"dr":{"j":["d"]},"ds":{"j":["d"]}}'))
A.dV(v.typeUniverse,JSON.parse('{"ac":1,"ad":1,"aV":2,"a1":1,"bq":2,"b5":2,"bm":2,"aF":1,"aJ":2}'))
var u=(function rtii(){var t=A.c9
return{Z:t("aW<bW,@>"),Y:t("f2"),C:t("h<aT>"),z:t("h<ae>"),d:t("h<y>"),H:t("h<af>"),c:t("h<aZ>"),k:t("h<an>"),B:t("h<ao>"),a:t("h<b6>"),h:t("h<aq>"),q:t("h<A>"),e:t("h<K>"),s:t("h<t>"),u:t("h<M>"),n:t("h<d>"),b:t("h<@>"),t:t("h<c>"),T:t("ah"),m:t("k"),g:t("G"),p:t("v<@>"),M:t("am<bW,@>"),j:t("j<@>"),P:t("av"),K:t("p"),L:t("f5"),N:t("t"),R:t("f"),D:t("az"),y:t("M"),i:t("d"),A:t("@"),S:t("c"),O:t("cG<av>?"),E:t("k?"),X:t("p?"),v:t("t?"),f:t("M?"),I:t("d?"),w:t("c?"),x:t("db?"),o:t("db")}})();(function constants(){var t=hunkHelpers.makeConstList
B.I=J.b_.prototype
B.c=J.h.prototype
B.b=J.ag.prototype
B.a=J.ai.prototype
B.J=J.Z.prototype
B.K=J.G.prototype
B.L=J.ak.prototype
B.A=J.bi.prototype
B.o=J.az.prototype
B.p=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.B=function() {
  var toStringFunction = Object.prototype.toString;
  function getTag(o) {
    var s = toStringFunction.call(o);
    return s.substring(8, s.length - 1);
  }
  function getUnknownTag(object, tag) {
    if (/^HTML[A-Z].*Element$/.test(tag)) {
      var name = toStringFunction.call(object);
      if (name == "[object Object]") return null;
      return "HTMLElement";
    }
  }
  function getUnknownTagGenericBrowser(object, tag) {
    if (object instanceof HTMLElement) return "HTMLElement";
    return getUnknownTag(object, tag);
  }
  function prototypeForTag(tag) {
    if (typeof window == "undefined") return null;
    if (typeof window[tag] == "undefined") return null;
    var constructor = window[tag];
    if (typeof constructor != "function") return null;
    return constructor.prototype;
  }
  function discriminator(tag) { return null; }
  var isBrowser = typeof HTMLElement == "function";
  return {
    getTag: getTag,
    getUnknownTag: isBrowser ? getUnknownTagGenericBrowser : getUnknownTag,
    prototypeForTag: prototypeForTag,
    discriminator: discriminator };
}
B.G=function(getTagFallback) {
  return function(hooks) {
    if (typeof navigator != "object") return hooks;
    var userAgent = navigator.userAgent;
    if (typeof userAgent != "string") return hooks;
    if (userAgent.indexOf("DumpRenderTree") >= 0) return hooks;
    if (userAgent.indexOf("Chrome") >= 0) {
      function confirm(p) {
        return typeof window == "object" && window[p] && window[p].name == p;
      }
      if (confirm("Window") && confirm("HTMLElement")) return hooks;
    }
    hooks.getTag = getTagFallback;
  };
}
B.C=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.F=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Firefox") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "GeoGeolocation": "Geolocation",
    "Location": "!Location",
    "WorkerMessageEvent": "MessageEvent",
    "XMLDocument": "!Document"};
  function getTagFirefox(o) {
    var tag = getTag(o);
    return quickMap[tag] || tag;
  }
  hooks.getTag = getTagFirefox;
}
B.E=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Trident/") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "HTMLDDElement": "HTMLElement",
    "HTMLDTElement": "HTMLElement",
    "HTMLPhraseElement": "HTMLElement",
    "Position": "Geoposition"
  };
  function getTagIE(o) {
    var tag = getTag(o);
    var newTag = quickMap[tag];
    if (newTag) return newTag;
    if (tag == "Object") {
      if (window.DataView && (o instanceof window.DataView)) return "DataView";
    }
    return tag;
  }
  function prototypeForTagIE(tag) {
    var constructor = window[tag];
    if (constructor == null) return null;
    return constructor.prototype;
  }
  hooks.getTag = getTagIE;
  hooks.prototypeForTag = prototypeForTagIE;
}
B.D=function(hooks) {
  var getTag = hooks.getTag;
  var prototypeForTag = hooks.prototypeForTag;
  function getTagFixed(o) {
    var tag = getTag(o);
    if (tag == "Document") {
      if (!!o.xmlVersion) return "!Document";
      return "!HTMLDocument";
    }
    return tag;
  }
  function prototypeForTagFixed(tag) {
    if (tag == "Document") return null;
    return prototypeForTag(tag);
  }
  hooks.getTag = getTagFixed;
  hooks.prototypeForTag = prototypeForTagFixed;
}
B.q=function(hooks) { return hooks; }

B.r=new A.c3()
B.j=new A.y(0,"pop")
B.f=new A.y(1,"good")
B.e=new A.y(2,"bad")
B.H=new A.y(3,"merge")
B.t=new A.y(4,"jump")
B.l=new A.y(5,"spring")
B.m=new A.y(6,"coin")
B.k=new A.y(7,"win")
B.u=new A.F(0,"idle")
B.v=new A.F(1,"run")
B.w=new A.F(2,"jump")
B.i=new A.F(3,"cheer")
B.h=new A.F(4,"sad")
B.n=new A.F(5,"carry")
B.x=t([8377343,5093631,3133375,6279786,16764741,16752700,16740223,15628253,10189823,5209087],u.t)
B.d=t([4.2,5.8,7.6,9.6,11.8,14.2,16.8,19.8,23,26.5],u.n)
B.y=t([],u.b)
B.M={}
B.z=new A.aX(B.M,[],A.c9("aX<bW,@>"))
B.N=new A.a2("call")
B.O=A.B("f_")
B.P=A.B("f0")
B.Q=A.B("dr")
B.R=A.B("ds")
B.S=A.B("du")
B.T=A.B("dv")
B.U=A.B("dw")
B.V=A.B("dF")
B.W=A.B("dG")
B.X=A.B("dH")
B.Y=A.B("dI")})();(function staticFields(){$.c1=null
$.U=A.b([],A.c9("h<p>"))
$.cI=null
$.cD=null
$.cC=null
$.da=null
$.d5=null
$.dd=null
$.c8=null
$.cd=null
$.cv=null})();(function lazyInitializers(){var t=hunkHelpers.lazyFinal
t($,"f1","aO",()=>A.eM("_$dart_dartClosure"))
t($,"f6","df",()=>A.b([new J.b0()],A.c9("h<aw>")))})();(function nativeSupport(){!function(){var t=function(a){var n={}
n[a]=1
return Object.keys(hunkHelpers.convertToFastObject(n))[0]}
v.getIsolateTag=function(a){return t("___dart_"+a+v.isolateTag)}
var s="___dart_isolate_tags_"
var r=Object[s]||(Object[s]=Object.create(null))
var q="_ZxYxX"
for(var p=0;;p++){var o=t(q+"_"+p+"_")
if(!(o in r)){r[o]=1
v.isolateTag=o
break}}v.dispatchPropertyName=v.getIsolateTag("dispatch_record")}()
hunkHelpers.setOrUpdateInterceptorsByTag({ArrayBuffer:A.a0,SharedArrayBuffer:A.a0,ArrayBufferView:A.at,DataView:A.b9,Float32Array:A.ba,Float64Array:A.bb,Int16Array:A.bc,Int32Array:A.bd,Int8Array:A.be,Uint16Array:A.bf,Uint32Array:A.bg,Uint8ClampedArray:A.au,CanvasPixelArray:A.au,Uint8Array:A.bh})
hunkHelpers.setOrUpdateLeafTags({ArrayBuffer:true,SharedArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.a1.$nativeSuperclassTag="ArrayBufferView"
A.aB.$nativeSuperclassTag="ArrayBufferView"
A.aC.$nativeSuperclassTag="ArrayBufferView"
A.ar.$nativeSuperclassTag="ArrayBufferView"
A.aD.$nativeSuperclassTag="ArrayBufferView"
A.aE.$nativeSuperclassTag="ArrayBufferView"
A.as.$nativeSuperclassTag="ArrayBufferView"})()
Function.prototype.$0=function(){return this()}
Function.prototype.$1=function(a){return this(a)}
Function.prototype.$2=function(a,b){return this(a,b)}
Function.prototype.$4=function(a,b,c,d){return this(a,b,c,d)}
Function.prototype.$3=function(a,b,c){return this(a,b,c)}
convertAllToFastObject(w)
convertToFastObject($);(function(a){if(typeof document==="undefined"){a(null)
return}if(typeof document.currentScript!="undefined"){a(document.currentScript)
return}var t=document.scripts
function onLoad(b){for(var r=0;r<t.length;++r){t[r].removeEventListener("load",onLoad,false)}a(b.target)}for(var s=0;s<t.length;++s){t[s].addEventListener("load",onLoad,false)}})(function(a){v.currentScript=a
var t=A.eV
if(typeof dartMainRunner==="function"){dartMainRunner(t,[])}else{t([])}})})()